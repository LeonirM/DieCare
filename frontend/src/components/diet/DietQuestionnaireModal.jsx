import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles, Utensils, Clock, DollarSign, Briefcase, Heart, AlertTriangle, Shield, Award } from 'lucide-react';
import { useSaveDietQuestionnaire, useGenerateWeeklyDiet } from '../../hooks/useDietPlannerData';

const DIET_TYPES = ['Vegetarian', 'Non Vegetarian', 'Eggetarian', 'Vegan', 'Jain'];
const CUISINES = ['North Indian', 'South Indian', 'Maharashtrian', 'Gujarati', 'Punjabi', 'Bengali', 'Chinese', 'Italian', 'Mixed'];
const MEALS_COUNT = [3, 4, 5, 6];
const ALLERGIES_LIST = ['Milk', 'Soy', 'Nuts', 'Gluten', 'Seafood', 'Egg', 'Other'];
const BUDGET_OPTIONS = ['Low', 'Medium', 'High'];
const COOKING_TIMES = ['15 Minutes', '30 Minutes', '1 Hour', 'No Preference'];
const EXERCISE_TIMINGS = ['Morning', 'Evening', 'Night'];
const WEIGHT_GOALS = ['Weight Loss', 'Weight Maintenance', 'Weight Gain'];
const CHEAT_FREQUENCIES = ['Never', 'Once Week', 'Twice Week'];

const DietQuestionnaireModal = ({ isOpen, onClose, initialData }) => {
  const saveQuestionnaireMutation = useSaveDietQuestionnaire();
  const generateDietMutation = useGenerateWeeklyDiet();

  const [activeStep, setActiveStep] = useState(1);

  const [formData, setFormData] = useState({
    dietType: 'Vegetarian',
    preferredCuisine: ['North Indian'],
    mealsPerDay: 6,
    allergies: [],
    foodsLove: ['Paneer', 'Oats', 'Green Tea'],
    foodsHate: ['Karela', 'Bitter Gourd'],
    budget: 'Medium',
    cookingTime: '30 Minutes',
    isOfficeCollege: false,
    carriesLunch: true,
    preferredMealTiming: {
      breakfast: '08:00 AM',
      lunch: '01:00 PM',
      dinner: '08:00 PM',
      snackTiming: '05:00 PM',
    },
    exerciseTiming: 'Morning',
    waterGoal: 2.5,
    weightGoal: 'Weight Maintenance',
    religiousRestrictions: 'None',
    cheatMealFrequency: 'Never',
  });

  const [loveInput, setLoveInput] = useState('');
  const [hateInput, setHateInput] = useState('');

  useEffect(() => {
    if (initialData?.questionnaire) {
      setFormData({
        ...formData,
        ...initialData.questionnaire,
      });
    }
  }, [initialData]);

  if (!isOpen) return null;

  const handleCuisineToggle = (c) => {
    setFormData((prev) => {
      const exists = prev.preferredCuisine.includes(c);
      if (exists) {
        if (prev.preferredCuisine.length === 1) return prev;
        return { ...prev, preferredCuisine: prev.preferredCuisine.filter((item) => item !== c) };
      } else {
        return { ...prev, preferredCuisine: [...prev.preferredCuisine, c] };
      }
    });
  };

  const handleAllergyToggle = (a) => {
    setFormData((prev) => {
      const exists = prev.allergies.includes(a);
      if (exists) {
        return { ...prev, allergies: prev.allergies.filter((item) => item !== a) };
      } else {
        return { ...prev, allergies: [...prev.allergies, a] };
      }
    });
  };

  const handleAddLove = () => {
    if (!loveInput.trim()) return;
    setFormData((prev) => ({ ...prev, foodsLove: [...prev.foodsLove, loveInput.trim()] }));
    setLoveInput('');
  };

  const handleRemoveLove = (index) => {
    setFormData((prev) => ({ ...prev, foodsLove: prev.foodsLove.filter((_, i) => i !== index) }));
  };

  const handleAddHate = () => {
    if (!hateInput.trim()) return;
    setFormData((prev) => ({ ...prev, foodsHate: [...prev.foodsHate, hateInput.trim()] }));
    setHateInput('');
  };

  const handleRemoveHate = (index) => {
    setFormData((prev) => ({ ...prev, foodsHate: prev.foodsHate.filter((_, i) => i !== index) }));
  };

  const handleSubmitAndGenerate = async (e) => {
    e.preventDefault();
    await saveQuestionnaireMutation.mutateAsync(formData);
    await generateDietMutation.mutateAsync();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-100 overflow-hidden my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-white/10 text-emerald-300 backdrop-blur-md">
              <Utensils className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">AI Dietary Preferences Questionnaire</h2>
              <p className="text-xs text-slate-300">Customizing your 7-Day Diabetes Meal Plan</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500">
          {[
            { step: 1, label: '1. Food & Cuisines' },
            { step: 2, label: '2. Lifestyle & Timing' },
            { step: 3, label: '3. Health & Goals' },
          ].map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setActiveStep(s.step)}
              className={`py-3 text-center border-b-2 transition-all ${
                activeStep === s.step ? 'border-emerald-600 text-emerald-700 bg-white' : 'border-transparent hover:text-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Questionnaire Form */}
        <form onSubmit={handleSubmitAndGenerate} className="p-6 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* STEP 1 */}
          {activeStep === 1 && (
            <div className="space-y-6 animate-fadeIn">
              {/* Q1: Diet Type */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  1. Diet Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {DIET_TYPES.map((dt) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => setFormData({ ...formData, dietType: dt })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                        formData.dietType === dt
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {dt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q2: Preferred Cuisine */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  2. Preferred Cuisine (Multi-select)
                </label>
                <div className="flex flex-wrap gap-2">
                  {CUISINES.map((c) => {
                    const isSelected = formData.preferredCuisine?.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleCuisineToggle(c)}
                        className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Q3: Meals Per Day */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  3. Meals Per Day (Diabetes Recommended: 6 Small Meals)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {MEALS_COUNT.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setFormData({ ...formData, mealsPerDay: cnt })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                        formData.mealsPerDay === cnt
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cnt} Meals / Day
                    </button>
                  ))}
                </div>
              </div>

              {/* Q4: Food Allergies */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  4. Food Allergies
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALLERGIES_LIST.map((a) => {
                    const isSelected = formData.allergies?.includes(a);
                    return (
                      <button
                        key={a}
                        type="button"
                        onClick={() => handleAllergyToggle(a)}
                        className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                          isSelected
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {a}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Q5 & Q6: Foods Loved / Hated */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">5. Foods You Love</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={loveInput}
                      onChange={(e) => setLoveInput(e.target.value)}
                      placeholder="e.g. Paneer, Oats"
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <button type="button" onClick={handleAddLove} className="px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {formData.foodsLove?.map((item, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-1">
                        ❤️ {item}
                        <button type="button" onClick={() => handleRemoveLove(idx)} className="text-emerald-500 hover:text-emerald-900">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">6. Foods You Dislike</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={hateInput}
                      onChange={(e) => setHateInput(e.target.value)}
                      placeholder="e.g. Karela, Pumpkin"
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <button type="button" onClick={handleAddHate} className="px-3 py-2 bg-slate-600 text-white rounded-xl text-xs font-bold">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {formData.foodsHate?.map((item, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1">
                        ❌ {item}
                        <button type="button" onClick={() => handleRemoveHate(idx)} className="text-slate-500 hover:text-slate-900">×</button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {activeStep === 2 && (
            <div className="space-y-6 animate-fadeIn">
              {/* Q7: Budget */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  7. Food Budget
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {BUDGET_OPTIONS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setFormData({ ...formData, budget: b })}
                      className={`py-3 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                        formData.budget === b
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {b} Budget
                    </button>
                  ))}
                </div>
              </div>

              {/* Q8: Cooking Time */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  8. Maximum Cooking Time Preference
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {COOKING_TIMES.map((ct) => (
                    <button
                      key={ct}
                      type="button"
                      onClick={() => setFormData({ ...formData, cookingTime: ct })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                        formData.cookingTime === ct
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {ct}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q9 & Q10: Office & Lunch Carry */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">9. Office / College Routine?</span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isOfficeCollege: !formData.isOfficeCollege })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${formData.isOfficeCollege ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}`}
                  >
                    {formData.isOfficeCollege ? 'Yes' : 'No'}
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">10. Carry Home Lunch?</span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, carriesLunch: !formData.carriesLunch })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${formData.carriesLunch ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}`}
                  >
                    {formData.carriesLunch ? 'Yes' : 'No'}
                  </button>
                </div>
              </div>

              {/* Q11: Preferred Meal Timing */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  11. Preferred Meal Timing Schedule
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="block font-bold text-slate-600 mb-1">Breakfast</span>
                    <input
                      type="text"
                      value={formData.preferredMealTiming?.breakfast || '08:00 AM'}
                      onChange={(e) => setFormData({ ...formData, preferredMealTiming: { ...formData.preferredMealTiming, breakfast: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                    />
                  </div>
                  <div>
                    <span className="block font-bold text-slate-600 mb-1">Lunch</span>
                    <input
                      type="text"
                      value={formData.preferredMealTiming?.lunch || '01:00 PM'}
                      onChange={(e) => setFormData({ ...formData, preferredMealTiming: { ...formData.preferredMealTiming, lunch: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                    />
                  </div>
                  <div>
                    <span className="block font-bold text-slate-600 mb-1">Evening Snack</span>
                    <input
                      type="text"
                      value={formData.preferredMealTiming?.snackTiming || '05:00 PM'}
                      onChange={(e) => setFormData({ ...formData, preferredMealTiming: { ...formData.preferredMealTiming, snackTiming: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                    />
                  </div>
                  <div>
                    <span className="block font-bold text-slate-600 mb-1">Dinner</span>
                    <input
                      type="text"
                      value={formData.preferredMealTiming?.dinner || '08:00 PM'}
                      onChange={(e) => setFormData({ ...formData, preferredMealTiming: { ...formData.preferredMealTiming, dinner: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Q12: Exercise Timing */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  12. Daily Exercise Timing
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {EXERCISE_TIMINGS.map((et) => (
                    <button
                      key={et}
                      type="button"
                      onClick={() => setFormData({ ...formData, exerciseTiming: et })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                        formData.exerciseTiming === et
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {et} Exercise
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {activeStep === 3 && (
            <div className="space-y-6 animate-fadeIn">
              {/* Q13: Water Goal */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  13. Daily Water Goal (Liters)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="10"
                  value={formData.waterGoal}
                  onChange={(e) => setFormData({ ...formData, waterGoal: parseFloat(e.target.value) || 2.5 })}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Q14: Weight Goal */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  14. Primary Weight Goal
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {WEIGHT_GOALS.map((wg) => (
                    <button
                      key={wg}
                      type="button"
                      onClick={() => setFormData({ ...formData, weightGoal: wg })}
                      className={`py-3 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                        formData.weightGoal === wg
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {wg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q15: Religious Restrictions */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  15. Religious or Fasting Restrictions
                </label>
                <input
                  type="text"
                  placeholder="e.g. No Onion/Garlic on Tuesdays, Halal, Kosher"
                  value={formData.religiousRestrictions}
                  onChange={(e) => setFormData({ ...formData, religiousRestrictions: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Q16: Cheat Meal Frequency */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  16. Cheat Meal Frequency
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {CHEAT_FREQUENCIES.map((cf) => (
                    <button
                      key={cf}
                      type="button"
                      onClick={() => setFormData({ ...formData, cheatMealFrequency: cf })}
                      className={`py-3 px-3 rounded-xl text-xs font-bold border text-center transition-all ${
                        formData.cheatMealFrequency === cf
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cf}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Bottom Controls */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            {activeStep > 1 ? (
              <button
                type="button"
                onClick={() => setActiveStep((prev) => prev - 1)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
              >
                Back
              </button>
            ) : (
              <span />
            )}

            {activeStep < 3 ? (
              <button
                type="button"
                onClick={() => setActiveStep((prev) => prev + 1)}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                Next Step →
              </button>
            ) : (
              <button
                type="submit"
                disabled={generateDietMutation.isPending}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-lg hover:from-emerald-700 hover:to-teal-700 flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {generateDietMutation.isPending ? 'Generating 7-Day AI Diet...' : 'Save & Generate 7-Day Diet'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default DietQuestionnaireModal;
