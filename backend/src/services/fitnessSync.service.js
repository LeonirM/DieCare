const googleOAuthService = require('./googleOAuth.service');
const googleFitService = require('./googleFit.service');
const FitnessData = require('../models/FitnessData');
const ActivitySession = require('../models/ActivitySession');
const SyncHistory = require('../models/SyncHistory');
const GoogleConnection = require('../models/GoogleConnection');

class FitnessSyncService {
  /**
   * Synchronize Google Fit data for user (past X days)
   */
  async syncUserData(userId, daysToSync = 30) {
    const syncStartedAt = new Date();
    let connectionRecord;

    try {
      // 1. Obtain Authenticated OAuth Client (handles auto-refresh if token expired)
      const { oauth2Client, connection } = await googleOAuthService.getAuthenticatedClient(userId);
      connectionRecord = connection;
      connectionRecord.lastSyncStatus = 'syncing';
      await connectionRecord.save();

      // 2. Compute Sync Window
      const endTime = new Date();
      const startTime = new Date();
      startTime.setDate(startTime.getDate() - daysToSync);
      startTime.setHours(0, 0, 0, 0);

      const startTimeMillis = startTime.getTime();
      const endTimeMillis = endTime.getTime();
      const startTimeIso = startTime.toISOString();
      const endTimeIso = endTime.toISOString();

      console.log(`[FitnessSync] Fetching Google Fit data for user ${userId} (${daysToSync} days)...`);

      // 3. Parallel fetch Google Fit datasets
      const [steps, distance, calories, activeMins, heartRates, sleep, sessions] = await Promise.all([
        googleFitService.fetchSteps(oauth2Client, startTimeMillis, endTimeMillis),
        googleFitService.fetchDistance(oauth2Client, startTimeMillis, endTimeMillis),
        googleFitService.fetchCalories(oauth2Client, startTimeMillis, endTimeMillis),
        googleFitService.fetchActiveMinutes(oauth2Client, startTimeMillis, endTimeMillis),
        googleFitService.fetchHeartRate(oauth2Client, startTimeMillis, endTimeMillis),
        googleFitService.fetchSleep(oauth2Client, startTimeMillis, endTimeMillis),
        googleFitService.fetchSessions(oauth2Client, startTimeIso, endTimeIso),
      ]);

      const allFitnessRecords = [
        ...steps,
        ...distance,
        ...calories,
        ...activeMins,
        ...heartRates,
        ...sleep,
      ];

      let recordsCreated = 0;
      let recordsUpdated = 0;

      // 4. Bulk Upsert into FitnessData (Duplicate Prevention Strategy)
      if (allFitnessRecords.length > 0) {
        // Clear any duplicate daily summary records for the synced dates to ensure clean state
        const uniqueDates = [...new Set(allFitnessRecords.map((r) => r.date).filter(Boolean))];
        if (uniqueDates.length > 0) {
          await FitnessData.deleteMany({
            userId,
            metricType: { $in: ['steps', 'distance', 'calories', 'activeMinutes', 'sleep', 'moveMinutes'] },
            date: { $in: uniqueDates },
          });
        }

        const bulkOps = allFitnessRecords.map((item) => {
          const itemDate = item.date || (item.startTime ? new Date(item.startTime).toISOString().split('T')[0] : '');
          const filter = {
            userId,
            metricType: item.metricType,
          };

          if (item.metricType === 'heartRate') {
            filter.startTime = item.startTime;
          } else {
            filter.date = itemDate;
          }

          return {
            updateOne: {
              filter,
              update: {
                $set: {
                  value: item.value,
                  unit: item.unit,
                  date: itemDate,
                  startTime: item.startTime,
                  endTime: item.endTime,
                  source: item.source,
                  metadata: item.metadata || {},
                },
              },
              upsert: true,
            },
          };
        });

        const result = await FitnessData.bulkWrite(bulkOps);
        recordsCreated += result.upsertedCount || 0;
        recordsUpdated += result.modifiedCount || 0;
      }


      // 5. Bulk Upsert into ActivitySession
      if (sessions.length > 0) {
        const sessionOps = sessions.map((sess) => ({
          updateOne: {
            filter: {
              userId,
              startTime: sess.startTime,
              endTime: sess.endTime,
              activityType: sess.activityType,
            },
            update: {
              $set: {
                duration: sess.duration,
                distance: sess.distance,
                calories: sess.calories,
                steps: sess.steps,
                source: sess.source,
                sourceDataId: sess.sourceDataId,
              },
            },
            upsert: true,
          },
        }));

        const sessionResult = await ActivitySession.bulkWrite(sessionOps);
        recordsCreated += sessionResult.upsertedCount || 0;
        recordsUpdated += sessionResult.modifiedCount || 0;
      }

      const totalFetched = allFitnessRecords.length + sessions.length;
      const syncCompletedAt = new Date();

      // 6. Record Sync Audit Entry
      await SyncHistory.create({
        userId,
        syncStartedAt,
        syncCompletedAt,
        status: 'success',
        recordsFetched: totalFetched,
        recordsCreated,
        recordsUpdated,
      });

      // 7. Update GoogleConnection status
      connectionRecord.lastSyncAt = syncCompletedAt;
      connectionRecord.lastSyncStatus = 'success';
      connectionRecord.lastSyncError = '';
      await connectionRecord.save();

      // Log details of retrieved datasets
      const totalStepsVal = steps.reduce((sum, r) => sum + (r.value || 0), 0);
      const totalDistVal = distance.reduce((sum, r) => sum + (r.value || 0), 0);
      const totalCalVal = calories.reduce((sum, r) => sum + (r.value || 0), 0);
      const totalActiveVal = activeMins.reduce((sum, r) => sum + (r.value || 0), 0);
      const totalSleepVal = sleep.reduce((sum, r) => sum + (r.value || 0), 0);
      const hrValues = heartRates.map((h) => h.value).filter(Boolean);

      const googleFitDataSummary = {
        steps: { count: steps.length, total: Math.round(totalStepsVal), sample: steps.slice(0, 3) },
        distance: { count: distance.length, totalKm: Math.round(totalDistVal * 100) / 100, sample: distance.slice(0, 3) },
        calories: { count: calories.length, totalKcal: Math.round(totalCalVal), sample: calories.slice(0, 3) },
        activeMinutes: { count: activeMins.length, totalMins: Math.round(totalActiveVal), sample: activeMins.slice(0, 3) },
        heartRate: {
          count: heartRates.length,
          minBpm: hrValues.length > 0 ? Math.min(...hrValues) : null,
          maxBpm: hrValues.length > 0 ? Math.max(...hrValues) : null,
          avgBpm: hrValues.length > 0 ? Math.round(hrValues.reduce((a, b) => a + b, 0) / hrValues.length) : null,
          sample: heartRates.slice(0, 3),
        },
        sleep: { count: sleep.length, totalHours: Math.round(totalSleepVal * 10) / 10, sample: sleep.slice(0, 3) },
        sessions: { count: sessions.length, sample: sessions.slice(0, 3) },
      };

      console.log('===========================================================');
      console.log(`📊 GOOGLE FIT DATA RETRIEVED (User: ${userId})`);
      console.log(`  👟 Steps: ${steps.length} daily buckets (Total: ${Math.round(totalStepsVal)} steps)`);
      console.log(`  📍 Distance: ${distance.length} daily buckets (Total: ${Math.round(totalDistVal * 100) / 100} km)`);
      console.log(`  🔥 Calories: ${calories.length} daily buckets (Total: ${Math.round(totalCalVal)} kcal)`);
      console.log(`  ⚡ Active Minutes: ${activeMins.length} daily buckets (Total: ${Math.round(totalActiveVal)} mins)`);
      console.log(`  ❤️  Heart Rate: ${heartRates.length} hourly readings (Avg: ${googleFitDataSummary.heartRate.avgBpm || 'N/A'} bpm)`);
      console.log(`  🌙 Sleep: ${sleep.length} records (Total: ${Math.round(totalSleepVal * 10) / 10} hrs)`);
      console.log(`  🏃 Activity Sessions: ${sessions.length} sessions`);
      console.log('===========================================================');

      return {
        success: true,
        lastSyncAt: syncCompletedAt,
        recordsFetched: totalFetched,
        recordsCreated,
        recordsUpdated,
        googleFitDataSummary,
      };

    } catch (error) {
      console.error(`❌ [FitnessSync] Sync failed for user ${userId}:`, error.message);

      if (connectionRecord) {
        connectionRecord.lastSyncStatus = 'failed';
        connectionRecord.lastSyncError = error.message;
        await connectionRecord.save();
      }

      await SyncHistory.create({
        userId,
        syncStartedAt,
        syncCompletedAt: new Date(),
        status: 'failed',
        errorMessage: error.message,
      });

      throw error;
    }
  }
}

module.exports = new FitnessSyncService();
