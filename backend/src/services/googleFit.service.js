const { google } = require('googleapis');

class GoogleFitService {
  /**
   * Fetch aggregate data buckets for a given time range
   */
  async fetchAggregateData(authClient, { startTimeMillis, endTimeMillis, dataTypeName, bucketTimeMillis = 86400000 }) {
    const fitness = google.fitness({ version: 'v1', auth: authClient });

    try {
      const response = await fitness.users.dataset.aggregate({
        userId: 'me',
        requestBody: {
          aggregateBy: [
            {
              dataTypeName,
            },
          ],
          bucketByTime: {
            durationMillis: String(bucketTimeMillis), // Daily buckets by default
          },
          startTimeMillis: String(startTimeMillis),
          endTimeMillis: String(endTimeMillis),
        },
      });

      return response.data.bucket || [];
    } catch (error) {
      console.warn(`⚠️ Google Fit dataset aggregate failed for ${dataTypeName}:`, error.message);
      return [];
    }
  }

  /**
   * Fetch Steps data
   */
  async fetchSteps(authClient, startTimeMillis, endTimeMillis) {
    const buckets = await this.fetchAggregateData(authClient, {
      startTimeMillis,
      endTimeMillis,
      dataTypeName: 'com.google.step_count.delta',
    });

    const results = [];
    buckets.forEach((bucket) => {
      const start = new Date(parseInt(bucket.startTimeMillis));
      const end = new Date(parseInt(bucket.endTimeMillis));
      let steps = 0;

      if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
        bucket.dataset[0].point.forEach((point) => {
          if (point.value && point.value[0]) {
            steps += point.value[0].intVal || point.value[0].fpVal || 0;
          }
        });
      }

      results.push({
        metricType: 'steps',
        value: Math.round(steps),
        unit: 'steps',
        date: start.toISOString().split('T')[0],
        startTime: start,
        endTime: end,
        source: 'com.google.step_count.delta',
      });
    });

    return results;
  }

  /**
   * Fetch Distance data (converted to KM)
   */
  async fetchDistance(authClient, startTimeMillis, endTimeMillis) {
    const buckets = await this.fetchAggregateData(authClient, {
      startTimeMillis,
      endTimeMillis,
      dataTypeName: 'com.google.distance.delta',
    });

    const results = [];
    buckets.forEach((bucket) => {
      const start = new Date(parseInt(bucket.startTimeMillis));
      const end = new Date(parseInt(bucket.endTimeMillis));
      let distanceMeters = 0;

      if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
        bucket.dataset[0].point.forEach((point) => {
          if (point.value && point.value[0]) {
            distanceMeters += point.value[0].fpVal || point.value[0].intVal || 0;
          }
        });
      }

      const distanceKm = Math.round((distanceMeters / 1000) * 100) / 100;

      results.push({
        metricType: 'distance',
        value: distanceKm,
        unit: 'km',
        date: start.toISOString().split('T')[0],
        startTime: start,
        endTime: end,
        source: 'com.google.distance.delta',
      });
    });

    return results;
  }

  /**
   * Fetch Calories Burned (kcal)
   */
  async fetchCalories(authClient, startTimeMillis, endTimeMillis) {
    const buckets = await this.fetchAggregateData(authClient, {
      startTimeMillis,
      endTimeMillis,
      dataTypeName: 'com.google.calories.expended',
    });

    const results = [];
    buckets.forEach((bucket) => {
      const start = new Date(parseInt(bucket.startTimeMillis));
      const end = new Date(parseInt(bucket.endTimeMillis));
      let calories = 0;

      if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
        bucket.dataset[0].point.forEach((point) => {
          if (point.value && point.value[0]) {
            calories += point.value[0].fpVal || point.value[0].intVal || 0;
          }
        });
      }

      results.push({
        metricType: 'calories',
        value: Math.round(calories),
        unit: 'kcal',
        date: start.toISOString().split('T')[0],
        startTime: start,
        endTime: end,
        source: 'com.google.calories.expended',
      });
    });

    return results;
  }

  /**
   * Fetch Active Minutes
   */
  async fetchActiveMinutes(authClient, startTimeMillis, endTimeMillis) {
    const buckets = await this.fetchAggregateData(authClient, {
      startTimeMillis,
      endTimeMillis,
      dataTypeName: 'com.google.active_minutes',
    });

    const results = [];
    buckets.forEach((bucket) => {
      const start = new Date(parseInt(bucket.startTimeMillis));
      const end = new Date(parseInt(bucket.endTimeMillis));
      let activeMins = 0;

      if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
        bucket.dataset[0].point.forEach((point) => {
          if (point.value && point.value[0]) {
            activeMins += point.value[0].intVal || point.value[0].fpVal || 0;
          }
        });
      }

      results.push({
        metricType: 'activeMinutes',
        value: Math.round(activeMins),
        unit: 'minutes',
        date: start.toISOString().split('T')[0],
        startTime: start,
        endTime: end,
        source: 'com.google.active_minutes',
      });
    });

    return results;
  }

  /**
   * Fetch Heart Rate readings (BPM)
   */
  async fetchHeartRate(authClient, startTimeMillis, endTimeMillis) {
    const buckets = await this.fetchAggregateData(authClient, {
      startTimeMillis,
      endTimeMillis,
      dataTypeName: 'com.google.heart_rate.bpm',
      bucketTimeMillis: 3600000, // Hourly buckets for heart rate resolution
    });

    const results = [];
    buckets.forEach((bucket) => {
      const start = new Date(parseInt(bucket.startTimeMillis));
      const end = new Date(parseInt(bucket.endTimeMillis));

      if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
        bucket.dataset[0].point.forEach((point) => {
          if (point.value && point.value.length > 0) {
            const bpm = point.value[0].fpVal || point.value[0].intVal || 0;
            const minBpm = point.value[1] ? (point.value[1].fpVal || point.value[1].intVal) : bpm;
            const maxBpm = point.value[2] ? (point.value[2].fpVal || point.value[2].intVal) : bpm;

            if (bpm > 0) {
              const pStart = new Date(parseInt(point.startTimeNanos ? point.startTimeNanos / 1000000 : bucket.startTimeMillis));
              results.push({
                metricType: 'heartRate',
                value: Math.round(bpm),
                unit: 'bpm',
                date: pStart.toISOString().split('T')[0],
                startTime: pStart,
                endTime: new Date(parseInt(point.endTimeNanos ? point.endTimeNanos / 1000000 : bucket.endTimeMillis)),
                source: 'com.google.heart_rate.bpm',
                metadata: {
                  min: Math.round(minBpm),
                  max: Math.round(maxBpm),
                },
              });
            }
          }
        });
      }
    });

    return results;
  }

  /**
   * Fetch Sleep Data (Duration in hours)
   */
  async fetchSleep(authClient, startTimeMillis, endTimeMillis) {
    const fitness = google.fitness({ version: 'v1', auth: authClient });

    try {
      const response = await fitness.users.dataset.aggregate({
        userId: 'me',
        requestBody: {
          aggregateBy: [
            {
              dataTypeName: 'com.google.sleep.segment',
            },
          ],
          bucketByTime: {
            durationMillis: String(86400000), // Daily buckets
          },
          startTimeMillis: String(startTimeMillis),
          endTimeMillis: String(endTimeMillis),
        },
      });

      const buckets = response.data.bucket || [];
      const results = [];

      buckets.forEach((bucket) => {
        const start = new Date(parseInt(bucket.startTimeMillis));
        const end = new Date(parseInt(bucket.endTimeMillis));
        let totalSleepMins = 0;

        if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
          bucket.dataset[0].point.forEach((point) => {
            const pStart = parseInt(point.startTimeNanos ? point.startTimeNanos / 1000000 : bucket.startTimeMillis);
            const pEnd = parseInt(point.endTimeNanos ? point.endTimeNanos / 1000000 : bucket.endTimeMillis);
            const durationMins = (pEnd - pStart) / 60000;
            totalSleepMins += durationMins;
          });
        }

        const sleepHours = Math.round((totalSleepMins / 60) * 10) / 10;
        if (sleepHours > 0) {
          results.push({
            metricType: 'sleep',
            value: sleepHours,
            unit: 'hours',
            date: start.toISOString().split('T')[0],
            startTime: start,
            endTime: end,
            source: 'com.google.sleep.segment',
            metadata: {
              totalMinutes: Math.round(totalSleepMins),
            },
          });
        }
      });

      return results;
    } catch (error) {
      console.warn('⚠️ Google Fit sleep fetch warning:', error.message);
      return [];
    }
  }

  /**
   * Fetch Activity Sessions (Walking, Running, Cycling, Workouts)
   */
  async fetchSessions(authClient, startTimeIso, endTimeIso) {
    const fitness = google.fitness({ version: 'v1', auth: authClient });

    try {
      const response = await fitness.users.sessions.list({
        userId: 'me',
        startTime: startTimeIso,
        endTime: endTimeIso,
      });

      const sessions = response.data.session || [];
      const activityMap = {
        1: 'Biking',
        7: 'Walking',
        8: 'Running',
        72: 'Sleeping',
        9: 'Aerobics',
        119: 'Workout',
        80: 'Squash',
        56: 'Running (treadmill)',
        57: 'Running',
      };

      return sessions.map((sess) => {
        const start = new Date(parseInt(sess.startTimeMillis));
        const end = new Date(parseInt(sess.endTimeMillis));
        const durationMins = Math.round((end - start) / 60000);
        const activityName = activityMap[sess.activityType] || sess.name || 'Activity Session';

        return {
          activityType: activityName,
          startTime: start,
          endTime: end,
          duration: durationMins,
          distance: 0,
          calories: 0,
          steps: 0,
          source: sess.application?.packageName || 'com.google.android.apps.fitness',
          sourceDataId: sess.id || '',
        };
      });
    } catch (error) {
      console.warn('⚠️ Google Fit sessions fetch warning:', error.message);
      return [];
    }
  }
}

module.exports = new GoogleFitService();
