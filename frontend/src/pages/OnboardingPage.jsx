import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { submitOnboardingApi } from '../services/profile.service';
import { calculateBMI, getBMICategory } from '../utils/bmi';
import { 
  HeartPulse, 
  User, 
  Activity, 
  Smile, 
  Target, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Sparkles,
  Info,
  Flame,
  Scale,
  Moon,
  Droplets,
  Zap,
  Award,
  ShieldAlert
} from 'lucide-react';
import toast from 'react-hot-toast';

// Zod Validation Schema for All Steps
const onboardingSchema = z.object({
  // Step 1
  age: z.coerce.number().min(1, 'Age must be positive').max(120, 'Please enter a valid age'),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say'], {
    required_error: 'Please select your gender',
  }),
  height: z.coerce.number().min(30, 'Height must be positive').max(300, 'Enter height in cm'),
  weight: z.coerce.number().min(2, 'Weight must be positive').max(500, 'Enter weight in kg'),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  emergencyContactRelation: z.string().optional(),

  // Step 2
  diabetesType: z.enum(['type1', 'type2', 'prediabetes', 'gestational'], {
    required_error: 'Please select diabetes type',
  }),
  diagnosisDate: z.string().optional(),
  hba1c: z.coerce.number().min(3, 'HbA1c must be positive').max(20, 'Maximum 20%'),
  fastingSugar: z.coerce.number().min(20, 'Must be positive').max(600, 'Enter valid sugar level'),
  postMealSugar: z.coerce.number().min(20, 'Must be positive').max(600, 'Enter valid sugar level'),
  bloodPressure: z.string().optional(),
  usesInsulin: z.boolean().default(false),
  currentMedicinesStr: z.string().optional(),
  allergiesStr: z.string().optional(),

  // Step 3
  occupation: z.string().optional(),
  activityLevel: z.enum(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active']).default('moderately_active'),
  exerciseDays: z.coerce.number().min(0).max(7).default(3),
  sleepHours: z.coerce.number().min(1).max(24).default(7),
  waterIntake: z.coerce.number().min(0.5).max(10).default(2.5),
  stressLevel: z.coerce.number().min(1).max(10).default(5),
  smoking: z.enum(['never', 'former', 'current']).default('never'),
  alcohol: z.enum(['never', 'occasional', 'frequent']).default('never'),
  foodPreference: z.enum(['vegetarian', 'non_vegetarian', 'vegan', 'jain']).default('vegetarian'),
  cuisineStr: z.string().optional(),
  foodAllergiesStr: z.string().optional(),

  // Step 4
  goals: z.array(z.string()).min(1, 'Please select at least one health goal'),
});

const OnboardingPage = () => {
  const { user, updateUserState } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      age: 35,
      gender: 'male',
      height: 172,
      weight: 70,
      diabetesType: 'type2',
      hba1c: 6.8,
      fastingSugar: 110,
      postMealSugar: 150,
      bloodPressure: '120/80',
      usesInsulin: false,
      currentMedicinesStr: 'Metformin 500mg',
      allergiesStr: 'None',
      occupation: 'Software Engineer',
      activityLevel: 'moderately_active',
      exerciseDays: 4,
      sleepHours: 7,
      waterIntake: 2.5,
      stressLevel: 5,
      smoking: 'never',
      alcohol: 'occasional',
      foodPreference: 'vegetarian',
      cuisineStr: 'Indian, Mediterranean',
      foodAllergiesStr: 'None',
      goals: ['maintain_sugar', 'reduce_hba1c'],
    },
  });

  // Watch inputs for live BMI & goal selection
  const heightVal = watch('height');
  const weightVal = watch('weight');
  const selectedGoals = watch('goals') || [];
  const selectedDiabetesType = watch('diabetesType');
  const selectedFoodPref = watch('foodPreference');
  const usesInsulinVal = watch('usesInsulin');
  const stressLevelVal = watch('stressLevel');

  const currentBMI = calculateBMI(heightVal, weightVal);
  const bmiCategory = getBMICategory(currentBMI);

  // Validate step before advancing
  const stepFieldsMap = {
    1: ['age', 'gender', 'height', 'weight'],
    2: ['diabetesType', 'hba1c', 'fastingSugar', 'postMealSugar'],
    3: ['activityLevel', 'exerciseDays', 'sleepHours', 'waterIntake', 'stressLevel', 'foodPreference'],
    4: ['goals'],
  };

  const handleNext = async () => {
    const fieldsToValidate = stepFieldsMap[currentStep];
    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleGoal = (goalId) => {
    const current = watch('goals') || [];
    if (current.includes(goalId)) {
      if (current.length === 1) {
        toast.error('Please keep at least one goal selected');
        return;
      }
      setValue('goals', current.filter((g) => g !== goalId), { shouldValidate: true });
    } else {
      setValue('goals', [...current, goalId], { shouldValidate: true });
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      // Format payloads correctly for API
      const payload = {
        age: Number(data.age),
        gender: data.gender,
        height: Number(data.height),
        weight: Number(data.weight),
        emergencyContact: {
          name: data.emergencyContactName || '',
          phone: data.emergencyContactPhone || '',
          relation: data.emergencyContactRelation || '',
        },
        diabetesType: data.diabetesType,
        diagnosisDate: data.diagnosisDate || '',
        hba1c: Number(data.hba1c),
        fastingSugar: Number(data.fastingSugar),
        postMealSugar: Number(data.postMealSugar),
        bloodPressure: data.bloodPressure || '120/80',
        usesInsulin: Boolean(data.usesInsulin),
        currentMedicines: data.currentMedicinesStr ? data.currentMedicinesStr.split(',').map((s) => s.trim()) : [],
        allergies: data.allergiesStr ? data.allergiesStr.split(',').map((s) => s.trim()) : [],
        occupation: data.occupation || '',
        activityLevel: data.activityLevel,
        exerciseDays: Number(data.exerciseDays),
        sleepHours: Number(data.sleepHours),
        waterIntake: Number(data.waterIntake),
        stressLevel: Number(data.stressLevel),
        smoking: data.smoking,
        alcohol: data.alcohol,
        foodPreference: data.foodPreference,
        cuisine: data.cuisineStr ? data.cuisineStr.split(',').map((s) => s.trim()) : ['Indian'],
        foodAllergies: data.foodAllergiesStr ? data.foodAllergiesStr.split(',').map((s) => s.trim()) : [],
        goals: data.goals,
      };

      const res = await submitOnboardingApi(payload);
      if (res.success) {
        toast.success('Onboarding complete! Welcome to DiaCare AI.');
        updateUserState({ isProfileCompleted: true });
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save onboarding details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step Indicators Data
  const steps = [
    { number: 1, title: 'Personal Info', icon: User },
    { number: 2, title: 'Medical Info', icon: Activity },
    { number: 3, title: 'Lifestyle', icon: Smile },
    { number: 4, title: 'Health Goals', icon: Target },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-600 text-white shadow-glow mb-3">
            <HeartPulse className="w-7 h-7 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Personalize Your Care Plan
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Step {currentStep} of 4 • Help DiaCare AI tailor your diabetes monitoring algorithm
          </p>
        </div>

        {/* Progress Bar & Step Chips */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200/80 mb-8">
          <div className="relative mb-6">
            <div className="overflow-hidden h-2.5 mb-2 text-xs flex rounded-full bg-slate-100">
              <div
                style={{ width: `${(currentStep / 4) * 100}%` }}
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600 transition-all duration-500 ease-out rounded-full"
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {steps.map((s) => {
              const Icon = s.icon;
              const isPassed = currentStep > s.number;
              const isCurrent = currentStep === s.number;
              return (
                <div
                  key={s.number}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-2 p-2 sm:p-3 rounded-xl transition-all ${
                    isCurrent
                      ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200 shadow-xs'
                      : isPassed
                      ? 'bg-emerald-50 text-emerald-700 font-medium'
                      : 'bg-slate-50 text-slate-400 font-normal'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      isCurrent
                        ? 'bg-blue-600 text-white'
                        : isPassed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isPassed ? <Check className="w-4 h-4" /> : s.number}
                  </div>
                  <span className="text-xs text-center sm:text-left hidden sm:inline">{s.title}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Wizard Form Card */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-soft border border-slate-100 min-h-[450px]">
            {/* STEP 1: PERSONAL INFORMATION */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-600" />
                    Personal Information
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Basic biometrics to baseline your metabolic rate.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Age */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Age (Years) *
                    </label>
                    <input
                      type="number"
                      {...register('age')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                    {errors.age && <p className="text-rose-500 text-xs mt-1">{errors.age.message}</p>}
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Gender *
                    </label>
                    <select
                      {...register('gender')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none bg-white"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">Prefer not to say</option>
                    </select>
                    {errors.gender && <p className="text-rose-500 text-xs mt-1">{errors.gender.message}</p>}
                  </div>

                  {/* Height */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Height (cm) *
                    </label>
                    <input
                      type="number"
                      {...register('height')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                    {errors.height && <p className="text-rose-500 text-xs mt-1">{errors.height.message}</p>}
                  </div>

                  {/* Weight */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Weight (kg) *
                    </label>
                    <input
                      type="number"
                      {...register('weight')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                    {errors.weight && <p className="text-rose-500 text-xs mt-1">{errors.weight.message}</p>}
                  </div>
                </div>

                {/* Auto Calculated BMI Display Badge */}
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-blue-600 text-white">
                      <Scale className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs uppercase font-semibold text-blue-900 tracking-wider">Calculated BMI</p>
                      <p className="text-2xl font-black text-blue-950">{currentBMI ? currentBMI : '--'}</p>
                    </div>
                  </div>
                  {currentBMI && (
                    <div className={`px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider ${bmiCategory.color}`}>
                      {bmiCategory.label}
                    </div>
                  )}
                </div>

                {/* Emergency Contact */}
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Emergency Contact (Optional)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Contact Name"
                      {...register('emergencyContactName')}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Phone Number"
                      {...register('emergencyContactPhone')}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="Relationship"
                      {...register('emergencyContactRelation')}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: MEDICAL INFORMATION */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-600" />
                    Medical & Clinical Information
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter your recent diabetes diagnosis & laboratory readings.
                  </p>
                </div>

                {/* Diabetes Type Cards Selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-3">
                    Diabetes Classification *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { id: 'type1', label: 'Type 1', desc: 'Insulin Dependent' },
                      { id: 'type2', label: 'Type 2', desc: 'Insulin Resistant' },
                      { id: 'type3', label: 'Prediabetes', desc: 'Elevated Risk' },
                      { id: 'gestational', label: 'Gestational', desc: 'Pregnancy Related' },
                    ].map((type) => {
                      const isSelected = selectedDiabetesType === type.id;
                      return (
                        <div
                          key={type.id}
                          onClick={() => setValue('diabetesType', type.id, { shouldValidate: true })}
                          className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <p className={`text-sm font-bold ${isSelected ? 'text-blue-700' : 'text-slate-800'}`}>
                            {type.label}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{type.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                  {errors.diabetesType && <p className="text-rose-500 text-xs mt-1">{errors.diabetesType.message}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {/* HbA1c */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Current HbA1c (%) *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      {...register('hba1c')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                    />
                    {errors.hba1c && <p className="text-rose-500 text-xs mt-1">{errors.hba1c.message}</p>}
                  </div>

                  {/* Fasting Sugar */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Fasting Sugar (mg/dL) *
                    </label>
                    <input
                      type="number"
                      {...register('fastingSugar')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                    />
                    {errors.fastingSugar && <p className="text-rose-500 text-xs mt-1">{errors.fastingSugar.message}</p>}
                  </div>

                  {/* Post Meal Sugar */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Post-Meal Sugar (mg/dL) *
                    </label>
                    <input
                      type="number"
                      {...register('postMealSugar')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                    />
                    {errors.postMealSugar && <p className="text-rose-500 text-xs mt-1">{errors.postMealSugar.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Blood Pressure */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Blood Pressure (mmHg)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 120/80"
                      {...register('bloodPressure')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                    />
                  </div>

                  {/* Uses Insulin Toggle */}
                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 mt-1">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Currently Using Insulin?</p>
                      <p className="text-[11px] text-slate-500">Enable if taking daily insulin shots</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        {...register('usesInsulin')}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>

                {/* Medicines & Allergies */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Current Medicines (Comma Separated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Metformin 500mg, Januvia"
                      {...register('currentMedicinesStr')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:border-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Medical Allergies
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Penicillin, Sulfa"
                      {...register('allergiesStr')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: LIFESTYLE */}
            {currentStep === 3 && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Smile className="w-5 h-5 text-blue-600" />
                    Lifestyle & Diet Profile
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Understand your daily habits, sleep, food preferences, and stress triggers.
                  </p>
                </div>

                {/* Food Preference Selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-3">
                    Food Preference *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { id: 'vegetarian', label: 'Vegetarian' },
                      { id: 'non_vegetarian', label: 'Non-Vegetarian' },
                      { id: 'vegan', label: 'Vegan' },
                      { id: 'jain', label: 'Jain' },
                    ].map((pref) => {
                      const isSelected = selectedFoodPref === pref.id;
                      return (
                        <div
                          key={pref.id}
                          onClick={() => setValue('foodPreference', pref.id, { shouldValidate: true })}
                          className={`p-3 rounded-xl border-2 cursor-pointer text-center font-bold text-xs transition-all ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-slate-200 text-slate-700 bg-white hover:border-slate-300'
                          }`}
                        >
                          {pref.label}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {/* Activity Level */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Activity Level
                    </label>
                    <select
                      {...register('activityLevel')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none bg-white"
                    >
                      <option value="sedentary">Sedentary (Desk Job)</option>
                      <option value="lightly_active">Lightly Active</option>
                      <option value="moderately_active">Moderately Active</option>
                      <option value="very_active">Very Active</option>
                      <option value="extra_active">Extra Active / Athlete</option>
                    </select>
                  </div>

                  {/* Exercise Days */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Exercise Days / Week
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="7"
                      {...register('exerciseDays')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none"
                    />
                  </div>

                  {/* Sleep Hours */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Avg Sleep (Hours)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      {...register('sleepHours')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none"
                    />
                  </div>
                </div>

                {/* Stress Level Slider */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Perceived Stress Level (1 to 10)
                    </label>
                    <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs font-black">
                      {stressLevelVal} / 10
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    {...register('stressLevel')}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                    <span>1 (Calm & Relaxed)</span>
                    <span>5 (Moderate)</span>
                    <span>10 (High Stress)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Smoking */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Smoking Habit
                    </label>
                    <select
                      {...register('smoking')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs outline-none bg-white"
                    >
                      <option value="never">Never Smoked</option>
                      <option value="former">Former Smoker</option>
                      <option value="current">Current Smoker</option>
                    </select>
                  </div>

                  {/* Alcohol */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Alcohol Intake
                    </label>
                    <select
                      {...register('alcohol')}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs outline-none bg-white"
                    >
                      <option value="never">Never / Teetotaler</option>
                      <option value="occasional">Occasional Drinker</option>
                      <option value="frequent">Frequent Drinker</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: HEALTH GOALS */}
            {currentStep === 4 && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Select Your Health Goals
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Choose what you want to focus on. Select all that apply.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { id: 'maintain_sugar', label: 'Maintain Sugar Levels', icon: Activity, desc: 'Keep glucose in target range 70-140 mg/dL' },
                    { id: 'reduce_hba1c', label: 'Reduce HbA1c %', icon: Flame, desc: 'Lower long-term blood sugar levels safely' },
                    { id: 'lose_weight', label: 'Lose Weight', icon: Scale, desc: 'Manage BMI with balanced caloric targets' },
                    { id: 'improve_diet', label: 'Improve Diet Quality', icon: Droplets, desc: 'Receive diabetic-friendly meal plans' },
                    { id: 'increase_exercise', label: 'Increase Physical Activity', icon: Zap, desc: 'Build daily workout habit and endurance' },
                    { id: 'better_sleep', label: 'Better Sleep Quality', icon: Moon, desc: 'Regulate circadian rhythm for insulin sensitivity' },
                  ].map((goal) => {
                    const Icon = goal.icon;
                    const isSelected = selectedGoals.includes(goal.id);
                    return (
                      <div
                        key={goal.id}
                        onClick={() => toggleGoal(goal.id)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3.5 ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/60 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h3 className={`text-sm font-bold ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>
                              {goal.label}
                            </h3>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                                <Check className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-1 leading-snug">{goal.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {errors.goals && <p className="text-rose-500 text-xs font-semibold">{errors.goals.message}</p>}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all ml-auto"
                >
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all disabled:opacity-70 ml-auto"
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving Profile...
                    </span>
                  ) : (
                    <>
                      <span>Complete & Launch Dashboard</span>
                      <Sparkles className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OnboardingPage;
