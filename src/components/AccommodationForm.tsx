import React, { useState, useId } from 'react';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  pmiId: string;
  extendedTime: boolean;
  extendedTimeAmount: string;
  additionalBreaks: boolean;
  additionalBreaksAmount: string;
  jaws: boolean;
  otherAccommodation: boolean;
  otherAccommodationDetails: string;
  rationales: {
    extendedTime: string;
    additionalBreaks: string;
    jaws: string;
    other: string;
  };
  releaseConsent: boolean;
  signature: string;
  signatureDate: string;
  supportingDocuments: File[];
}

interface FormErrors {
  [key: string]: string;
}

export default function AccommodationForm() {
  const formId = useId();
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    pmiId: '',
    extendedTime: false,
    extendedTimeAmount: '',
    additionalBreaks: false,
    additionalBreaksAmount: '',
    jaws: false,
    otherAccommodation: false,
    otherAccommodationDetails: '',
    rationales: {
      extendedTime: '',
      additionalBreaks: '',
      jaws: '',
      other: '',
    },
    releaseConsent: false,
    signature: '',
    signatureDate: new Date().toISOString().split('T')[0],
    supportingDocuments: [],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Personal Information
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    }
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }
    if (!formData.pmiId.trim()) {
      newErrors.pmiId = 'PMI ID number is required';
    }

    // Accommodation selections
    const hasAccommodation = formData.extendedTime || formData.additionalBreaks ||
                             formData.jaws || formData.otherAccommodation;
    if (!hasAccommodation) {
      newErrors.accommodations = 'Please select at least one accommodation';
    }

    // Extended time validation
    if (formData.extendedTime && !formData.extendedTimeAmount.trim()) {
      newErrors.extendedTimeAmount = 'Please specify the amount of extended time needed';
    }

    // Additional breaks validation
    if (formData.additionalBreaks && !formData.additionalBreaksAmount.trim()) {
      newErrors.additionalBreaksAmount = 'Please specify the total minutes of breaks needed';
    }

    // Other accommodation validation
    if (formData.otherAccommodation && !formData.otherAccommodationDetails.trim()) {
      newErrors.otherAccommodationDetails = 'Please describe the other accommodation needed';
    }

    // Rationale validations
    if (formData.extendedTime && !formData.rationales.extendedTime.trim()) {
      newErrors.rationaleExtendedTime = 'Please provide a rationale for extended time';
    }
    if (formData.additionalBreaks && !formData.rationales.additionalBreaks.trim()) {
      newErrors.rationaleAdditionalBreaks = 'Please provide a rationale for additional breaks';
    }
    if (formData.jaws && !formData.rationales.jaws.trim()) {
      newErrors.rationaleJaws = 'Please provide a rationale for JAWS screen reader';
    }
    if (formData.otherAccommodation && !formData.rationales.other.trim()) {
      newErrors.rationaleOther = 'Please provide a rationale for other accommodation';
    }

    // Consent validation
    if (!formData.releaseConsent) {
      newErrors.releaseConsent = 'You must consent to the release of information to proceed';
    }

    // Signature validation
    if (!formData.signature.trim()) {
      newErrors.signature = 'Your signature (typed full name) is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleRationaleChange = (
    accommodationType: keyof FormData['rationales'],
    value: string
  ) => {
    setFormData(prev => ({
      ...prev,
      rationales: {
        ...prev.rationales,
        [accommodationType]: value,
      },
    }));

    // Clear error when user starts typing
    const errorKey = `rationale${accommodationType.charAt(0).toUpperCase() + accommodationType.slice(1)}`;
    if (errors[errorKey]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileArray = Array.from(files);
      setFormData(prev => ({
        ...prev,
        supportingDocuments: fileArray,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      // Focus on first error
      const firstErrorKey = Object.keys(errors)[0];
      const firstErrorElement = document.getElementById(`${formId}-${firstErrorKey}`);
      firstErrorElement?.focus();
      return;
    }

    setSubmitStatus('submitting');

    // Simulate form submission
    try {
      // Here you would typically send data to your backend
      console.log('Form data:', formData);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSubmitStatus('success');
    } catch (error) {
      setSubmitStatus('error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Exam Accommodations Request Form
        </h1>
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6" role="region" aria-label="Form instructions">
          <p className="text-sm text-gray-700 mb-2">
            Complete all sections of this form to request testing accommodations for your PMI exam.
            PMI will review your documentation and contact you if additional information is needed.
          </p>
          <p className="text-sm text-gray-700">
            <span className="text-red-600 font-semibold" aria-label="required">*</span> indicates a required field
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Personal Information Section */}
        <fieldset className="mb-8 border border-gray-300 rounded-lg p-6">
          <legend className="text-xl font-semibold text-gray-900 px-2">
            Personal Information
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            {/* First Name */}
            <div>
              <label
                htmlFor={`${formId}-firstName`}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                First Name <span className="text-red-600" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id={`${formId}-firstName`}
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                aria-required="true"
                aria-invalid={!!errors.firstName}
                aria-describedby={errors.firstName ? `${formId}-firstName-error` : undefined}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.firstName ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.firstName && (
                <p id={`${formId}-firstName-error`} className="mt-1 text-sm text-red-600" role="alert">
                  {errors.firstName}
                </p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <label
                htmlFor={`${formId}-lastName`}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Last Name <span className="text-red-600" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id={`${formId}-lastName`}
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                aria-required="true"
                aria-invalid={!!errors.lastName}
                aria-describedby={errors.lastName ? `${formId}-lastName-error` : undefined}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.lastName ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.lastName && (
                <p id={`${formId}-lastName-error`} className="mt-1 text-sm text-red-600" role="alert">
                  {errors.lastName}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor={`${formId}-email`}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email Address <span className="text-red-600" aria-label="required">*</span>
              </label>
              <input
                type="email"
                id={`${formId}-email`}
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                aria-required="true"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? `${formId}-email-error` : undefined}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.email && (
                <p id={`${formId}-email-error`} className="mt-1 text-sm text-red-600" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor={`${formId}-phoneNumber`}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Phone Number <span className="text-red-600" aria-label="required">*</span>
              </label>
              <input
                type="tel"
                id={`${formId}-phoneNumber`}
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                aria-required="true"
                aria-invalid={!!errors.phoneNumber}
                aria-describedby={errors.phoneNumber ? `${formId}-phoneNumber-error` : undefined}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.phoneNumber ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.phoneNumber && (
                <p id={`${formId}-phoneNumber-error`} className="mt-1 text-sm text-red-600" role="alert">
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            {/* Date of Birth */}
            <div>
              <label
                htmlFor={`${formId}-dateOfBirth`}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Date of Birth <span className="text-red-600" aria-label="required">*</span>
              </label>
              <input
                type="date"
                id={`${formId}-dateOfBirth`}
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                aria-required="true"
                aria-invalid={!!errors.dateOfBirth}
                aria-describedby={errors.dateOfBirth ? `${formId}-dateOfBirth-error` : undefined}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.dateOfBirth && (
                <p id={`${formId}-dateOfBirth-error`} className="mt-1 text-sm text-red-600" role="alert">
                  {errors.dateOfBirth}
                </p>
              )}
            </div>

            {/* PMI ID */}
            <div>
              <label
                htmlFor={`${formId}-pmiId`}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                PMI ID Number <span className="text-red-600" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id={`${formId}-pmiId`}
                name="pmiId"
                value={formData.pmiId}
                onChange={handleInputChange}
                aria-required="true"
                aria-invalid={!!errors.pmiId}
                aria-describedby={errors.pmiId ? `${formId}-pmiId-error` : undefined}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.pmiId ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.pmiId && (
                <p id={`${formId}-pmiId-error`} className="mt-1 text-sm text-red-600" role="alert">
                  {errors.pmiId}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        {/* Accommodation Requests Section */}
        <fieldset className="mb-8 border border-gray-300 rounded-lg p-6">
          <legend className="text-xl font-semibold text-gray-900 px-2">
            Requested Accommodations
          </legend>

          <p className="text-sm text-gray-600 mt-2 mb-4">
            Select all accommodations you are requesting. You will be asked to provide a rationale for each selection.
          </p>

          {errors.accommodations && (
            <p className="mb-4 text-sm text-red-600 font-semibold" role="alert">
              {errors.accommodations}
            </p>
          )}

          <div className="space-y-6 mt-4">
            {/* Extended Time */}
            <div>
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    id={`${formId}-extendedTime`}
                    name="extendedTime"
                    checked={formData.extendedTime}
                    onChange={handleInputChange}
                    aria-describedby={`${formId}-extendedTime-desc`}
                    aria-controls={`${formId}-extendedTime-details`}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="ml-3 flex-1">
                  <label htmlFor={`${formId}-extendedTime`} className="font-medium text-gray-700">
                    Extended Time
                  </label>
                  <p id={`${formId}-extendedTime-desc`} className="text-sm text-gray-500">
                    Request additional time beyond the standard exam duration
                  </p>
                </div>
              </div>

              {formData.extendedTime && (
                <div id={`${formId}-extendedTime-details`} className="ml-7 mt-3">
                  <label
                    htmlFor={`${formId}-extendedTimeAmount`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Specify amount of extended time needed <span className="text-red-600" aria-label="required">*</span>
                  </label>
                  <input
                    type="text"
                    id={`${formId}-extendedTimeAmount`}
                    name="extendedTimeAmount"
                    value={formData.extendedTimeAmount}
                    onChange={handleInputChange}
                    placeholder="e.g., Time and a half, Double time, 50% additional time"
                    aria-required="true"
                    aria-invalid={!!errors.extendedTimeAmount}
                    aria-describedby={errors.extendedTimeAmount ? `${formId}-extendedTimeAmount-error` : undefined}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.extendedTimeAmount ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.extendedTimeAmount && (
                    <p id={`${formId}-extendedTimeAmount-error`} className="mt-1 text-sm text-red-600" role="alert">
                      {errors.extendedTimeAmount}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Additional Breaks */}
            <div>
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    id={`${formId}-additionalBreaks`}
                    name="additionalBreaks"
                    checked={formData.additionalBreaks}
                    onChange={handleInputChange}
                    aria-describedby={`${formId}-additionalBreaks-desc`}
                    aria-controls={`${formId}-additionalBreaks-details`}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="ml-3 flex-1">
                  <label htmlFor={`${formId}-additionalBreaks`} className="font-medium text-gray-700">
                    Additional Breaks
                  </label>
                  <p id={`${formId}-additionalBreaks-desc`} className="text-sm text-gray-500">
                    Request additional 10-minute breaks per testing hour
                  </p>
                </div>
              </div>

              {formData.additionalBreaks && (
                <div id={`${formId}-additionalBreaks-details`} className="ml-7 mt-3">
                  <label
                    htmlFor={`${formId}-additionalBreaksAmount`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Total break time needed (in minutes) <span className="text-red-600" aria-label="required">*</span>
                  </label>
                  <input
                    type="text"
                    id={`${formId}-additionalBreaksAmount`}
                    name="additionalBreaksAmount"
                    value={formData.additionalBreaksAmount}
                    onChange={handleInputChange}
                    placeholder="e.g., 30 minutes, 60 minutes"
                    aria-required="true"
                    aria-invalid={!!errors.additionalBreaksAmount}
                    aria-describedby={errors.additionalBreaksAmount ? `${formId}-additionalBreaksAmount-error` : undefined}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.additionalBreaksAmount ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.additionalBreaksAmount && (
                    <p id={`${formId}-additionalBreaksAmount-error`} className="mt-1 text-sm text-red-600" role="alert">
                      {errors.additionalBreaksAmount}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* JAWS Screen Reader */}
            <div>
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    id={`${formId}-jaws`}
                    name="jaws"
                    checked={formData.jaws}
                    onChange={handleInputChange}
                    aria-describedby={`${formId}-jaws-desc`}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="ml-3 flex-1">
                  <label htmlFor={`${formId}-jaws`} className="font-medium text-gray-700">
                    JAWS Screen Reader
                  </label>
                  <p id={`${formId}-jaws-desc`} className="text-sm text-gray-500">
                    Request use of JAWS (Job Access With Speech) screen reading software
                  </p>
                  <p className="text-xs text-gray-500 mt-1 italic">
                    Note: This accommodation includes a private testing room
                  </p>
                </div>
              </div>
            </div>

            {/* Other Accommodation */}
            <div>
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    id={`${formId}-otherAccommodation`}
                    name="otherAccommodation"
                    checked={formData.otherAccommodation}
                    onChange={handleInputChange}
                    aria-describedby={`${formId}-otherAccommodation-desc`}
                    aria-controls={`${formId}-otherAccommodation-details`}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="ml-3 flex-1">
                  <label htmlFor={`${formId}-otherAccommodation`} className="font-medium text-gray-700">
                    Other Accommodation
                  </label>
                  <p id={`${formId}-otherAccommodation-desc`} className="text-sm text-gray-500">
                    Request an accommodation not listed above
                  </p>
                </div>
              </div>

              {formData.otherAccommodation && (
                <div id={`${formId}-otherAccommodation-details`} className="ml-7 mt-3">
                  <label
                    htmlFor={`${formId}-otherAccommodationDetails`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Describe the accommodation you need <span className="text-red-600" aria-label="required">*</span>
                  </label>
                  <input
                    type="text"
                    id={`${formId}-otherAccommodationDetails`}
                    name="otherAccommodationDetails"
                    value={formData.otherAccommodationDetails}
                    onChange={handleInputChange}
                    placeholder="Please specify the accommodation"
                    aria-required="true"
                    aria-invalid={!!errors.otherAccommodationDetails}
                    aria-describedby={errors.otherAccommodationDetails ? `${formId}-otherAccommodationDetails-error` : undefined}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.otherAccommodationDetails ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.otherAccommodationDetails && (
                    <p id={`${formId}-otherAccommodationDetails-error`} className="mt-1 text-sm text-red-600" role="alert">
                      {errors.otherAccommodationDetails}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </fieldset>

        {/* Rationale Section - Dynamically shown */}
        {(formData.extendedTime || formData.additionalBreaks || formData.jaws || formData.otherAccommodation) && (
          <fieldset className="mb-8 border border-gray-300 rounded-lg p-6">
            <legend className="text-xl font-semibold text-gray-900 px-2">
              Rationale for Requested Accommodations
            </legend>

            <p className="text-sm text-gray-600 mt-2 mb-4">
              For each accommodation selected, explain why you need this accommodation to access the exam.
              Describe your functional limitations and how the accommodation addresses them.
            </p>

            <div className="space-y-6 mt-4">
              {/* Extended Time Rationale */}
              {formData.extendedTime && (
                <div>
                  <label
                    htmlFor={`${formId}-rationaleExtendedTime`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Rationale for Extended Time <span className="text-red-600" aria-label="required">*</span>
                  </label>
                  <textarea
                    id={`${formId}-rationaleExtendedTime`}
                    value={formData.rationales.extendedTime}
                    onChange={(e) => handleRationaleChange('extendedTime', e.target.value)}
                    rows={4}
                    aria-required="true"
                    aria-invalid={!!errors.rationaleExtendedTime}
                    aria-describedby={errors.rationaleExtendedTime ? `${formId}-rationaleExtendedTime-error` : `${formId}-rationaleExtendedTime-hint`}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.rationaleExtendedTime ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Explain why you need extended time to access the exam..."
                  />
                  <p id={`${formId}-rationaleExtendedTime-hint`} className="mt-1 text-xs text-gray-500">
                    Describe your functional limitations and how extended time helps you access the exam content
                  </p>
                  {errors.rationaleExtendedTime && (
                    <p id={`${formId}-rationaleExtendedTime-error`} className="mt-1 text-sm text-red-600" role="alert">
                      {errors.rationaleExtendedTime}
                    </p>
                  )}
                </div>
              )}

              {/* Additional Breaks Rationale */}
              {formData.additionalBreaks && (
                <div>
                  <label
                    htmlFor={`${formId}-rationaleAdditionalBreaks`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Rationale for Additional Breaks <span className="text-red-600" aria-label="required">*</span>
                  </label>
                  <textarea
                    id={`${formId}-rationaleAdditionalBreaks`}
                    value={formData.rationales.additionalBreaks}
                    onChange={(e) => handleRationaleChange('additionalBreaks', e.target.value)}
                    rows={4}
                    aria-required="true"
                    aria-invalid={!!errors.rationaleAdditionalBreaks}
                    aria-describedby={errors.rationaleAdditionalBreaks ? `${formId}-rationaleAdditionalBreaks-error` : `${formId}-rationaleAdditionalBreaks-hint`}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.rationaleAdditionalBreaks ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Explain why you need additional breaks to access the exam..."
                  />
                  <p id={`${formId}-rationaleAdditionalBreaks-hint`} className="mt-1 text-xs text-gray-500">
                    Describe your functional limitations and how additional breaks help you access the exam content
                  </p>
                  {errors.rationaleAdditionalBreaks && (
                    <p id={`${formId}-rationaleAdditionalBreaks-error`} className="mt-1 text-sm text-red-600" role="alert">
                      {errors.rationaleAdditionalBreaks}
                    </p>
                  )}
                </div>
              )}

              {/* JAWS Rationale */}
              {formData.jaws && (
                <div>
                  <label
                    htmlFor={`${formId}-rationaleJaws`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Rationale for JAWS Screen Reader <span className="text-red-600" aria-label="required">*</span>
                  </label>
                  <textarea
                    id={`${formId}-rationaleJaws`}
                    value={formData.rationales.jaws}
                    onChange={(e) => handleRationaleChange('jaws', e.target.value)}
                    rows={4}
                    aria-required="true"
                    aria-invalid={!!errors.rationaleJaws}
                    aria-describedby={errors.rationaleJaws ? `${formId}-rationaleJaws-error` : `${formId}-rationaleJaws-hint`}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.rationaleJaws ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Explain why you need JAWS screen reader to access the exam..."
                  />
                  <p id={`${formId}-rationaleJaws-hint`} className="mt-1 text-xs text-gray-500">
                    Describe your functional limitations and how JAWS helps you access the exam content
                  </p>
                  {errors.rationaleJaws && (
                    <p id={`${formId}-rationaleJaws-error`} className="mt-1 text-sm text-red-600" role="alert">
                      {errors.rationaleJaws}
                    </p>
                  )}
                </div>
              )}

              {/* Other Accommodation Rationale */}
              {formData.otherAccommodation && (
                <div>
                  <label
                    htmlFor={`${formId}-rationaleOther`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Rationale for Other Accommodation <span className="text-red-600" aria-label="required">*</span>
                  </label>
                  <textarea
                    id={`${formId}-rationaleOther`}
                    value={formData.rationales.other}
                    onChange={(e) => handleRationaleChange('other', e.target.value)}
                    rows={4}
                    aria-required="true"
                    aria-invalid={!!errors.rationaleOther}
                    aria-describedby={errors.rationaleOther ? `${formId}-rationaleOther-error` : `${formId}-rationaleOther-hint`}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.rationaleOther ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Explain why you need this accommodation to access the exam..."
                  />
                  <p id={`${formId}-rationaleOther-hint`} className="mt-1 text-xs text-gray-500">
                    Describe your functional limitations and how this accommodation helps you access the exam content
                  </p>
                  {errors.rationaleOther && (
                    <p id={`${formId}-rationaleOther-error`} className="mt-1 text-sm text-red-600" role="alert">
                      {errors.rationaleOther}
                    </p>
                  )}
                </div>
              )}
            </div>
          </fieldset>
        )}

        {/* Supporting Documentation Section */}
        <fieldset className="mb-8 border border-gray-300 rounded-lg p-6">
          <legend className="text-xl font-semibold text-gray-900 px-2">
            Supporting Documentation
          </legend>

          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-4">
              Upload documentation from a qualified healthcare provider that supports your accommodation request.
              Documentation must be current based on the guidelines in the original form.
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-md p-4 mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">File Requirements:</h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>Accepted formats: PDF, DOC, DOCX, JPG, PNG</li>
                <li>Maximum file size: 10MB per file</li>
                <li>You may upload multiple documents</li>
                <li>Documentation must be on provider's letterhead and signed</li>
              </ul>
            </div>

            <label
              htmlFor={`${formId}-supportingDocuments`}
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Upload Documentation
            </label>
            <input
              type="file"
              id={`${formId}-supportingDocuments`}
              onChange={handleFileChange}
              multiple
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              aria-describedby={`${formId}-supportingDocuments-hint`}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            />
            <p id={`${formId}-supportingDocuments-hint`} className="mt-2 text-xs text-gray-500">
              Select one or more files to upload
            </p>

            {formData.supportingDocuments.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Selected files:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  {formData.supportingDocuments.map((file, index) => (
                    <li key={index} className="flex items-center">
                      <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </fieldset>

        {/* Consent and Signature Section */}
        <fieldset className="mb-8 border border-gray-300 rounded-lg p-6">
          <legend className="text-xl font-semibold text-gray-900 px-2">
            Release of Information and Signature
          </legend>

          <div className="mt-4 space-y-6">
            {/* Consent Checkbox */}
            <div>
              <div className="flex items-start">
                <div className="flex items-center h-5 mt-1">
                  <input
                    type="checkbox"
                    id={`${formId}-releaseConsent`}
                    name="releaseConsent"
                    checked={formData.releaseConsent}
                    onChange={handleInputChange}
                    aria-required="true"
                    aria-invalid={!!errors.releaseConsent}
                    aria-describedby={`${formId}-releaseConsent-text ${errors.releaseConsent ? `${formId}-releaseConsent-error` : ''}`}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="ml-3">
                  <label htmlFor={`${formId}-releaseConsent`} className="font-medium text-gray-700">
                    I consent to the release of information <span className="text-red-600" aria-label="required">*</span>
                  </label>
                  <p id={`${formId}-releaseConsent-text`} className="text-sm text-gray-600 mt-1">
                    I grant permission to school officials and my healthcare provider(s) to release my
                    education-related records and/or my medical or psychological records to PMI and its
                    designee solely for the purpose of reviewing my request for testing accommodations.
                  </p>
                </div>
              </div>
              {errors.releaseConsent && (
                <p id={`${formId}-releaseConsent-error`} className="mt-2 ml-7 text-sm text-red-600" role="alert">
                  {errors.releaseConsent}
                </p>
              )}
            </div>

            {/* Signature Field */}
            <div>
              <label
                htmlFor={`${formId}-signature`}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Your Full Name (Digital Signature) <span className="text-red-600" aria-label="required">*</span>
              </label>
              <input
                type="text"
                id={`${formId}-signature`}
                name="signature"
                value={formData.signature}
                onChange={handleInputChange}
                placeholder="Type your full legal name"
                aria-required="true"
                aria-invalid={!!errors.signature}
                aria-describedby={errors.signature ? `${formId}-signature-error` : `${formId}-signature-hint`}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.signature ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <p id={`${formId}-signature-hint`} className="mt-1 text-xs text-gray-500">
                By typing your name, you are providing a legally binding electronic signature
              </p>
              {errors.signature && (
                <p id={`${formId}-signature-error`} className="mt-1 text-sm text-red-600" role="alert">
                  {errors.signature}
                </p>
              )}
            </div>

            {/* Signature Date */}
            <div>
              <label
                htmlFor={`${formId}-signatureDate`}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Date <span className="text-red-600" aria-label="required">*</span>
              </label>
              <input
                type="date"
                id={`${formId}-signatureDate`}
                name="signatureDate"
                value={formData.signatureDate}
                onChange={handleInputChange}
                aria-required="true"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </fieldset>

        {/* Submit Button */}
        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={submitStatus === 'submitting'}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitStatus === 'submitting' ? 'Submitting...' : 'Submit Accommodation Request'}
          </button>

          {submitStatus === 'success' && (
            <div className="flex items-center text-green-600" role="alert" aria-live="polite">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Form submitted successfully!
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="flex items-center text-red-600" role="alert" aria-live="polite">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              Submission failed. Please try again.
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
