import React, { useState, useEffect } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useProfile, useUpdateProfile } from '../hooks/useProfileData';
import {
  User,
  ShieldCheck,
  Heart,
  Activity,
  Stethoscope,
  Utensils,
  Target,
  Edit3,
  Save,
  X,
  Plus,
  Trash2,
  CheckCircle2,
  Lock,
  Phone,
  Scale,
  Ruler,
  Calendar,
  Zap,
  Moon,
  Droplets,
  AlertTriangle,
  Award,
  Sparkles,
} from 'lucide-react';

const DIABETES_TYPES = [
  { value: 'type1', label: 'Type 1 Diabetes' },
  { value: 'type2', label: 'Type 2 Diabetes' },
  { value: 'prediabetes', label: 'Prediabetes' },
  { value: 'gestational', label: 'Gestational Diabetes' },
];

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary (Little to no exercise)' },
  { value: 'lightly_active', label: 'Lightly Active (1-3 days/week)' },
  { value: 'moderately_active', label: 'Moderately Active (3-5 days/week)' },
  { value: 'very_active', label: 'Very Active (6-7 days/week)' },
  { value: 'extra_active', label: 'Extra Active (Physical job or hard training)' },
];

const SMOKING_OPTIONS = [
  { value: 'never', label: 'Never Smoked' },
  { value: 'former', label: 'Former Smoker' },
  { value: 'current', label: 'Current Smoker' },
];

const ALCOHOL_OPTIONS = [
  { value: 'never', label: 'Never' },
  { value: 'occasional', label: 'Occasional' },
  { value: 'frequent', label: 'Frequent' },
];

const DIET_PREFERENCES = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'non_vegetarian', label: 'Non-Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'jain', label: 'Jain' },
];

const AVAILABLE_GOALS = [
  { id: 'maintain_sugar', label: 'Maintain Blood Sugar In Target Range', icon: '🎯' },
  { id: 'weight_loss', label: 'Healthy Weight Management', icon: '⚖️' },
  { id: 'improve_hba1c', label: 'Lower & Optimize HbA1c', icon: '📈' },
  { id: 'build_exercise', label: 'Build Daily Fitness & Exercise Habit', icon: '🏃' },
  { id: 'reduce_stress', label: 'Stress Management & Relaxation', icon: '🧘' },
  { id: 'better_sleep', label: 'Improve Nightly Sleep Quality', icon: '🌙' },
  { id: 'healthy_diet', label: 'Follow Diabetes-Friendly Nutrition', icon: '🥗' },
  { id: 'med_compliance', label: '100% On-Time Medication Compliance', icon: '💊' },
];

const ProfilePage = () => {
  const { data: profileResponse, isLoading, isError } = useProfile();
  const updateProfileMutation = useUpdateProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    gender: 'male',
    height: '',
    weight: '',
    emergencyContact: { name: '', phone: '', relation: '' },
    diabetesType: 'type2',
    diagnosisDate: '',
    hba1c: '',
    fastingSugar: '',
    postMealSugar: '',
    bloodPressure: '120/80',
    usesInsulin: false,
    currentMedicines: [],
    allergies: [],
    occupation: '',
    activityLevel: 'moderately_active',
    exerciseDays: 3,
    sleepHours: 7,
    waterIntake: 2.5,
    stressLevel: 5,
    smoking: 'never',
    alcohol: 'never',
    foodPreference: 'vegetarian',
    cuisine: ['Indian'],
    foodAllergies: [],
    goals: ['maintain_sugar'],
  });

  // Array Item Temp Input States
  const [newMedicine, setNewMedicine] = useState('');
  const [newAllergy, setNewAllergy] = useState('');
  const [newCuisine, setNewCuisine] = useState('');
  const [newFoodAllergy, setNewFoodAllergy] = useState('');

  const user = profileResponse?.data?.user;
  const profile = profileResponse?.data?.profile;

  // Initialize Form Data when Profile fetched
  useEffect(() => {
    if (profileResponse?.data) {
      const u = profileResponse.data.user || {};
      const p = profileResponse.data.profile || {};

      setFormData({
        fullName: u.fullName || '',
        age: p.age || '',
        gender: p.gender || 'male',
        height: p.height || '',
        weight: p.weight || '',
        emergencyContact: {
          name: p.emergencyContact?.name || '',
          phone: p.emergencyContact?.phone || '',
          relation: p.emergencyContact?.relation || '',
        },
        diabetesType: p.diabetesType || 'type2',
        diagnosisDate: p.diagnosisDate || '',
        hba1c: p.hba1c || 6.5,
        fastingSugar: p.fastingSugar || 100,
        postMealSugar: p.postMealSugar || 140,
        bloodPressure: p.bloodPressure || '120/80',
        usesInsulin: p.usesInsulin || false,
        currentMedicines: p.currentMedicines || [],
        allergies: p.allergies || [],
        occupation: p.occupation || '',
        activityLevel: p.activityLevel || 'moderately_active',
        exerciseDays: p.exerciseDays || 3,
        sleepHours: p.sleepHours || 7,
        waterIntake: p.waterIntake || 2.5,
        stressLevel: p.stressLevel || 5,
        smoking: p.smoking || 'never',
        alcohol: p.alcohol || 'never',
        foodPreference: p.foodPreference || 'vegetarian',
        cuisine: p.cuisine || ['Indian'],
        foodAllergies: p.foodAllergies || [],
        goals: p.goals || ['maintain_sugar'],
      });
    }
  }, [profileResponse]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleEmergencyChange = (subField, value) => {
    setFormData((prev) => ({
      ...prev,
      emergencyContact: {
        ...prev.emergencyContact,
        [subField]: value,
      },
    }));
  };

  // Add Item helper
  const handleAddItem = (field, itemValue, setItemValue) => {
    if (!itemValue.trim()) return;
    setFormData((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), itemValue.trim()],
    }));
    setItemValue('');
  };

  // Remove Item helper
  const handleRemoveItem = (field, index) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  // Toggle Goal helper
  const handleToggleGoal = (goalId) => {
    setFormData((prev) => {
      const exists = prev.goals.includes(goalId);
      if (exists) {
        if (prev.goals.length === 1) return prev; // Keep at least 1 goal
        return { ...prev, goals: prev.goals.filter((g) => g !== goalId) };
      } else {
        return { ...prev, goals: [...prev.goals, goalId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfileMutation.mutateAsync(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (profileResponse?.data) {
      const u = profileResponse.data.user || {};
      const p = profileResponse.data.profile || {};
      setFormData({
        fullName: u.fullName || '',
        age: p.age || '',
        gender: p.gender || 'male',
        height: p.height || '',
        weight: p.weight || '',
        emergencyContact: {
          name: p.emergencyContact?.name || '',
          phone: p.emergencyContact?.phone || '',
          relation: p.emergencyContact?.relation || '',
        },
        diabetesType: p.diabetesType || 'type2',
        diagnosisDate: p.diagnosisDate || '',
        hba1c: p.hba1c || 6.5,
        fastingSugar: p.fastingSugar || 100,
        postMealSugar: p.postMealSugar || 140,
        bloodPressure: p.bloodPressure || '120/80',
        usesInsulin: p.usesInsulin || false,
        currentMedicines: p.currentMedicines || [],
        allergies: p.allergies || [],
        occupation: p.occupation || '',
        activityLevel: p.activityLevel || 'moderately_active',
        exerciseDays: p.exerciseDays || 3,
        sleepHours: p.sleepHours || 7,
        waterIntake: p.waterIntake || 2.5,
        stressLevel: p.stressLevel || 5,
        smoking: p.smoking || 'never',
        alcohol: p.alcohol || 'never',
        foodPreference: p.foodPreference || 'vegetarian',
        cuisine: p.cuisine || ['Indian'],
        foodAllergies: p.foodAllergies || [],
        goals: p.goals || ['maintain_sugar'],
      });
    }
    setIsEditing(false);
  };

  // BMI Category Calculator
  const getBmiCategory = (bmi) => {
    if (!bmi) return { label: 'Unknown', color: 'bg-slate-100 text-slate-600 border-slate-200' };
    if (bmi < 18.5) return { label: 'Underweight', color: 'bg-amber-50 text-amber-700 border-amber-200' };
    if (bmi <= 24.9) return { label: 'Normal Weight', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (bmi <= 29.9) return { label: 'Overweight', color: 'bg-orange-50 text-orange-700 border-orange-200' };
    return { label: 'Obese', color: 'bg-rose-50 text-rose-700 border-rose-200' };
  };

  // Live BMI preview
  const liveBmi = formData.height && formData.weight
    ? parseFloat((formData.weight / Math.pow(formData.height / 100, 2)).toFixed(1))
    : profile?.bmi || 0;

  const bmiCat = getBmiCategory(liveBmi);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-44 bg-slate-200 rounded-3xl" />
          <div className="h-14 bg-slate-200 rounded-2xl" />
          <div className="h-96 bg-slate-200 rounded-3xl" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6 pb-12">
        {/* Top Header Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-cyan-400 to-indigo-500 flex items-center justify-center text-2xl font-black text-white shadow-lg ring-4 ring-white/10 shrink-0">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {user?.fullName || 'Patient Profile'}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Patient
                  </span>
                  {user?.isProfileCompleted && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      Verified Health Profile
                    </span>
                  )}
                </div>
                <p className="text-slate-300 text-sm flex items-center gap-2">
                  <span>{user?.email}</span>
                  <Lock className="w-3.5 h-3.5 text-slate-400" title="Account Email (Protected)" />
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start md:self-center">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-5 py-2.5 rounded-2xl bg-white text-indigo-900 font-bold text-sm shadow-md hover:bg-slate-100 transition-all flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4 text-indigo-600" /> Edit Profile
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2.5 rounded-2xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition-all flex items-center gap-1.5"
                  >
                    <X className="w-4 h-4" /> Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={updateProfileMutation.isPending}
                    className="px-5 py-2.5 rounded-2xl bg-emerald-500 text-white font-bold text-sm shadow-lg hover:bg-emerald-600 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Summary Bar */}
          <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <span className="text-slate-400 font-semibold block">Diabetes Type</span>
              <span className="text-white font-bold text-sm mt-0.5 block capitalize">
                {formData.diabetesType?.replace('_', ' ') || 'Type 2'}
              </span>
            </div>

            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <span className="text-slate-400 font-semibold block">BMI (Body Mass)</span>
              <span className="text-cyan-300 font-bold text-sm mt-0.5 block">
                {liveBmi || '--'} ({bmiCat.label})
              </span>
            </div>

            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <span className="text-slate-400 font-semibold block">Target HbA1c</span>
              <span className="text-emerald-300 font-bold text-sm mt-0.5 block">
                {formData.hba1c ? `${formData.hba1c}%` : 'Not Set'}
              </span>
            </div>

            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <span className="text-slate-400 font-semibold block">Health Goals</span>
              <span className="text-amber-300 font-bold text-sm mt-0.5 block">
                {formData.goals?.length || 0} Goals Selected
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex overflow-x-auto no-scrollbar gap-2 p-1.5 bg-slate-100/80 rounded-2xl border border-slate-200">
          {[
            { id: 'personal', label: 'Personal & Emergency', icon: User },
            { id: 'medical', label: 'Medical & Clinical', icon: Stethoscope },
            { id: 'lifestyle', label: 'Lifestyle & Diet', icon: Utensils },
            { id: 'goals', label: 'Health Goals', icon: Target },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-white text-indigo-600 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
          {/* TAB 1: PERSONAL & EMERGENCY */}
          {activeTab === 'personal' && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-600" /> Account & Personal Information
                </h3>
                <p className="text-xs text-slate-500">Your core demographic and physical identity records.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                      required
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-900">
                      {formData.fullName || 'Not specified'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Email Address <span className="text-slate-400 font-normal lowercase">(read-only)</span>
                  </label>
                  <div className="px-4 py-3 rounded-2xl bg-slate-100 border border-slate-200 text-sm font-semibold text-slate-500 flex items-center justify-between">
                    <span>{user?.email}</span>
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Age (Years)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.age ? `${formData.age} years old` : 'Not specified'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Gender
                  </label>
                  {isEditing ? (
                    <select
                      value={formData.gender}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    >
                      {GENDERS.map((g) => (
                        <option key={g.value} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800 capitalize">
                      {GENDERS.find((g) => g.value === formData.gender)?.label || formData.gender}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-indigo-500" /> Height (cm)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="30"
                      max="300"
                      value={formData.height}
                      onChange={(e) => handleInputChange('height', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.height ? `${formData.height} cm` : 'Not specified'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-indigo-500" /> Weight (kg)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="2"
                      max="500"
                      step="0.1"
                      value={formData.weight}
                      onChange={(e) => handleInputChange('weight', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.weight ? `${formData.weight} kg` : 'Not specified'}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider block">
                        Body Mass Index (BMI)
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xl font-black text-slate-900">{liveBmi || '--'}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${bmiCat.color}`}>
                          {bmiCat.label}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 max-w-xs text-right hidden sm:block">
                      Automatically calculated from your current height and weight settings.
                    </p>
                  </div>
                </div>
              </div>

              {/* Emergency Contact Section */}
              <div className="pt-6 border-t border-slate-100 space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-rose-500" /> Emergency Contact
                  </h4>
                  <p className="text-xs text-slate-500">Contact details for urgent health notifications.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Contact Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.emergencyContact.name}
                        onChange={(e) => handleEmergencyChange('name', e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                      />
                    ) : (
                      <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 text-sm font-semibold text-slate-800">
                        {formData.emergencyContact.name || 'Not specified'}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Phone Number</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.emergencyContact.phone}
                        onChange={(e) => handleEmergencyChange('phone', e.target.value)}
                        placeholder="+1 555-0199"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                      />
                    ) : (
                      <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 text-sm font-semibold text-slate-800">
                        {formData.emergencyContact.phone || 'Not specified'}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Relationship</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.emergencyContact.relation}
                        onChange={(e) => handleEmergencyChange('relation', e.target.value)}
                        placeholder="e.g. Spouse / Parent"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                      />
                    ) : (
                      <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 text-sm font-semibold text-slate-800">
                        {formData.emergencyContact.relation || 'Not specified'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MEDICAL & CLINICAL */}
          {activeTab === 'medical' && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-indigo-600" /> Diabetes & Clinical Parameters
                </h3>
                <p className="text-xs text-slate-500">Your clinical diagnosis, glucose thresholds, and prescriptions.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Diabetes Type
                  </label>
                  {isEditing ? (
                    <select
                      value={formData.diabetesType}
                      onChange={(e) => handleInputChange('diabetesType', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    >
                      {DIABETES_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {DIABETES_TYPES.find((t) => t.value === formData.diabetesType)?.label || formData.diabetesType}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Diagnosis Date
                  </label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={formData.diagnosisDate}
                      onChange={(e) => handleInputChange('diagnosisDate', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.diagnosisDate || 'Not specified'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Recent HbA1c (%)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="3"
                      max="20"
                      step="0.1"
                      value={formData.hba1c}
                      onChange={(e) => handleInputChange('hba1c', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.hba1c ? `${formData.hba1c}%` : 'Not specified'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Blood Pressure (mmHg)
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      placeholder="e.g. 120/80"
                      value={formData.bloodPressure}
                      onChange={(e) => handleInputChange('bloodPressure', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.bloodPressure || '120/80'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Target Fasting Sugar (mg/dL)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="20"
                      max="600"
                      value={formData.fastingSugar}
                      onChange={(e) => handleInputChange('fastingSugar', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.fastingSugar ? `${formData.fastingSugar} mg/dL` : 'Not specified'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Target Post-Meal Sugar (mg/dL)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="20"
                      max="600"
                      value={formData.postMealSugar}
                      onChange={(e) => handleInputChange('postMealSugar', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.postMealSugar ? `${formData.postMealSugar} mg/dL` : 'Not specified'}
                    </div>
                  )}
                </div>

                {/* Uses Insulin Toggle */}
                <div className="sm:col-span-2 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold text-slate-900 block">Insulin Treatment</span>
                    <span className="text-xs text-slate-500 block">Do you currently use insulin therapy for diabetes management?</span>
                  </div>
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => handleInputChange('usesInsulin', !formData.usesInsulin)}
                      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                        formData.usesInsulin ? 'bg-indigo-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                          formData.usesInsulin ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  ) : (
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${formData.usesInsulin ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-700'}`}>
                      {formData.usesInsulin ? 'Yes, Uses Insulin' : 'No Insulin'}
                    </span>
                  )}
                </div>
              </div>

              {/* Current Medicines Tag Section */}
              <div className="pt-6 border-t border-slate-100 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Current Prescribed Medicines</h4>
                  <p className="text-xs text-slate-500">List of active daily diabetes medications.</p>
                </div>

                {isEditing && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMedicine}
                      onChange={(e) => setNewMedicine(e.target.value)}
                      placeholder="Add medicine (e.g. Metformin 500mg)"
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddItem('currentMedicines', newMedicine, setNewMedicine)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {formData.currentMedicines?.length > 0 ? (
                    formData.currentMedicines.map((med, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold flex items-center gap-2"
                      >
                        💊 {med}
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem('currentMedicines', idx)}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No medications recorded.</span>
                  )}
                </div>
              </div>

              {/* Allergies Section */}
              <div className="pt-4 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Drug / Medical Allergies</h4>
                  <p className="text-xs text-slate-500">Any adverse drug reactions or medical sensitivities.</p>
                </div>

                {isEditing && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newAllergy}
                      onChange={(e) => setNewAllergy(e.target.value)}
                      placeholder="Add allergy (e.g. Penicillin)"
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddItem('allergies', newAllergy, setNewAllergy)}
                      className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {formData.allergies?.length > 0 ? (
                    formData.allergies.map((all, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-2"
                      >
                        ⚠️ {all}
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem('allergies', idx)}
                            className="text-rose-400 hover:text-rose-800"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No known drug allergies.</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LIFESTYLE & DIET */}
          {activeTab === 'lifestyle' && (
            <div className="space-y-8 animate-fadeIn">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-indigo-600" /> Lifestyle & Nutrition Habits
                </h3>
                <p className="text-xs text-slate-500">Your daily routines, physical activity, sleep, and dietary preferences.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Occupation
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.occupation}
                      onChange={(e) => handleInputChange('occupation', e.target.value)}
                      placeholder="e.g. Software Engineer"
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.occupation || 'Not specified'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Physical Activity Level
                  </label>
                  {isEditing ? (
                    <select
                      value={formData.activityLevel}
                      onChange={(e) => handleInputChange('activityLevel', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    >
                      {ACTIVITY_LEVELS.map((act) => (
                        <option key={act.value} value={act.value}>
                          {act.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {ACTIVITY_LEVELS.find((act) => act.value === formData.activityLevel)?.label || formData.activityLevel}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Exercise Frequency (Days / Week)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="0"
                      max="7"
                      value={formData.exerciseDays}
                      onChange={(e) => handleInputChange('exerciseDays', parseInt(e.target.value, 10) || 0)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.exerciseDays} days a week
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Moon className="w-3.5 h-3.5 text-indigo-500" /> Average Sleep (Hours / Night)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="1"
                      max="24"
                      step="0.5"
                      value={formData.sleepHours}
                      onChange={(e) => handleInputChange('sleepHours', parseFloat(e.target.value) || 7)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.sleepHours} hours a night
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-sky-500" /> Daily Water Goal (Liters)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      min="0.5"
                      max="10"
                      step="0.1"
                      value={formData.waterIntake}
                      onChange={(e) => handleInputChange('waterIntake', parseFloat(e.target.value) || 2.5)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    />
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {formData.waterIntake} Liters per day
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Stress Level ({formData.stressLevel}/10)
                  </label>
                  {isEditing ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={formData.stressLevel}
                        onChange={(e) => handleInputChange('stressLevel', parseInt(e.target.value, 10))}
                        className="w-full accent-indigo-600"
                      />
                      <div className="flex justify-between text-[11px] text-slate-400 font-bold">
                        <span>1 (Very Low)</span>
                        <span>5 (Moderate)</span>
                        <span>10 (Severe)</span>
                      </div>
                    </div>
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800 flex items-center justify-between">
                      <span>{formData.stressLevel} out of 10</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${formData.stressLevel <= 4 ? 'bg-emerald-100 text-emerald-700' : formData.stressLevel <= 7 ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                        {formData.stressLevel <= 4 ? 'Low Stress' : formData.stressLevel <= 7 ? 'Moderate' : 'High Stress'}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Smoking Habit
                  </label>
                  {isEditing ? (
                    <select
                      value={formData.smoking}
                      onChange={(e) => handleInputChange('smoking', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    >
                      {SMOKING_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {SMOKING_OPTIONS.find((s) => s.value === formData.smoking)?.label || formData.smoking}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Alcohol Consumption
                  </label>
                  {isEditing ? (
                    <select
                      value={formData.alcohol}
                      onChange={(e) => handleInputChange('alcohol', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    >
                      {ALCOHOL_OPTIONS.map((a) => (
                        <option key={a.value} value={a.value}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800">
                      {ALCOHOL_OPTIONS.find((a) => a.value === formData.alcohol)?.label || formData.alcohol}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">
                    Food Preference
                  </label>
                  {isEditing ? (
                    <select
                      value={formData.foodPreference}
                      onChange={(e) => handleInputChange('foodPreference', e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:bg-white focus:border-indigo-500 focus:outline-none"
                    >
                      {DIET_PREFERENCES.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-800 capitalize">
                      {DIET_PREFERENCES.find((d) => d.value === formData.foodPreference)?.label || formData.foodPreference}
                    </div>
                  )}
                </div>
              </div>

              {/* Preferred Cuisines */}
              <div className="pt-6 border-t border-slate-100 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Preferred Cuisines</h4>
                  <p className="text-xs text-slate-500">Helps AI customize personalized daily diet plans.</p>
                </div>

                {isEditing && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCuisine}
                      onChange={(e) => setNewCuisine(e.target.value)}
                      placeholder="Add cuisine (e.g. South Indian, Mediterranean)"
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddItem('cuisine', newCuisine, setNewCuisine)}
                      className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {formData.cuisine?.length > 0 ? (
                    formData.cuisine.map((cui, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-2"
                      >
                        🍱 {cui}
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem('cuisine', idx)}
                            className="text-amber-400 hover:text-amber-900"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No cuisines specified.</span>
                  )}
                </div>
              </div>

              {/* Food Allergies */}
              <div className="pt-4 space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Food Intolerances & Allergies</h4>
                  <p className="text-xs text-slate-500">Dietary ingredients to exclude from AI recommendations.</p>
                </div>

                {isEditing && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFoodAllergy}
                      onChange={(e) => setNewFoodAllergy(e.target.value)}
                      placeholder="Add food allergy (e.g. Peanuts, Gluten, Lactose)"
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddItem('foodAllergies', newFoodAllergy, setNewFoodAllergy)}
                      className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {formData.foodAllergies?.length > 0 ? (
                    formData.foodAllergies.map((fa, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-2"
                      >
                        🚫 {fa}
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem('foodAllergies', idx)}
                            className="text-rose-400 hover:text-rose-800"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No food allergies specified.</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HEALTH GOALS */}
          {activeTab === 'goals' && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-600" /> Health & Diabetes Management Goals
                </h3>
                <p className="text-xs text-slate-500">Select your active focus goals to guide your daily recommendations.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {AVAILABLE_GOALS.map((goal) => {
                  const isSelected = formData.goals?.includes(goal.id);
                  return (
                    <div
                      key={goal.id}
                      onClick={() => isEditing && handleToggleGoal(goal.id)}
                      className={`p-4 rounded-2xl border transition-all ${
                        isEditing ? 'cursor-pointer hover:shadow-md' : 'cursor-default'
                      } ${
                        isSelected
                          ? 'bg-indigo-50/80 border-indigo-300 ring-2 ring-indigo-500/20'
                          : 'bg-slate-50 border-slate-200/80 opacity-75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{goal.icon}</span>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{goal.label}</p>
                            <p className="text-[11px] text-slate-500">
                              {isSelected ? 'Active Target Goal' : 'Click to select'}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sticky Bottom Actions inside Edit Mode */}
          {isEditing && (
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-5 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateProfileMutation.isPending}
                className="px-6 py-2.5 rounded-2xl bg-indigo-600 text-white font-bold text-sm shadow-md hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {updateProfileMutation.isPending ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </div>
          )}
        </form>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
