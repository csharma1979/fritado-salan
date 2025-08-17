import React, { useState } from 'react'
import { IoMdAddCircle } from 'react-icons/io'
import { AiFillSave } from 'react-icons/ai'
import { RxCross2 } from 'react-icons/rx'
import { useNavigate } from 'react-router-dom'
import { savePackage } from '../../../services/Subscription/PackageManagerService'

const PackageManagerAddForm = () => {
  const [packageName, setPackageName] = useState('')
  const [packagePrice, setPackagePrice] = useState('')
  const [validity, setValidity] = useState('')
  const [validityUnit, setValidityUnit] = useState('Days')
  const [blogPost, setBlogPost] = useState('')
  const [leadFlowAutomation, setLeadFlowAutomation] = useState('')
  const [keywordResearch, setKeywordResearch] = useState('Unlimited Recommendation')
  const [socialMediaAutomation, setSocialMediaAutomation] = useState('Unlimited Potential')
  const [seamlessIntegration, setSeamlessIntegration] = useState('Unlimited Potential')
  const [performanceTesting, setPerformanceTesting] = useState('Unlimited Potential')
  const [analyticsDashboard, setAnalyticsDashboard] = useState('Unlimited Potential')
  const [videoCreation, setVideoCreation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  // State for checkbox selection and dropdown values
  const [featureSelections, setFeatureSelections] = useState({
    socialMediaAutomationChecked: false,
    keywordResearchChecked: false,
    seamlessIntegrationChecked: false,
    performanceTestingChecked: false,
    analyticsDashboardChecked: false,
  })

  const title = {
    icon: <IoMdAddCircle size={34} />,
    text: 'Add Package',
  }

  const handleCheckboxChange = (feature, value) => {
    setFeatureSelections({
      ...featureSelections,
      [feature]: value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    const requestBody = {
      packageName,
      packagePrice,
      validity: `${validity} ${validityUnit}`,
      blogPost,
      socialMediaAutomation: featureSelections.socialMediaAutomationChecked
        ? socialMediaAutomation
        : null,
      keywordResearch: featureSelections.keywordResearchChecked ? keywordResearch : null,
      seamlessIntegration: featureSelections.seamlessIntegrationChecked
        ? seamlessIntegration
        : null,
      performanceTesting: featureSelections.performanceTestingChecked ? performanceTesting : null,
      analyticsDashboard: featureSelections.analyticsDashboardChecked ? analyticsDashboard : null,
      videoCreation,
      leadFlowAutomation,
    }

    try {
      const response = await savePackage(requestBody)
      setSuccess('Package created successfully!')

      // Reset form fields
      setPackageName('')
      setPackagePrice('')
      setValidity('')
      setValidityUnit('Days')
      setBlogPost('')
      setKeywordResearch('Unlimited Recommendation')
      setSocialMediaAutomation('Unlimited Potential')
      setSeamlessIntegration('Unlimited Potential')
      setPerformanceTesting('Unlimited Potential')
      setAnalyticsDashboard('Unlimited Potential')
      setVideoCreation('')
      setLeadFlowAutomation('')
      setFeatureSelections({
        socialMediaAutomationChecked: false,
        keywordResearchChecked: false,
        seamlessIntegrationChecked: false,
        performanceTestingChecked: false,
        analyticsDashboardChecked: false,
      })

       navigate('/admin/package-manager')
    } catch (error) {
      setError('Error while saving package. Please try again.')
      console.error('Error while saving package:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    navigate('/admin/package-manager')
  }
  return (
    <div className="container mx-auto">
      <div className="border rounded shadow-sm p-4 bg-white">
        <div className="d-flex flex-row align-items-center">
          {title.icon}
          <h1 className="text-dark fw-normal ps-3 mb-0">{title.text}</h1>
        </div>

        <form className="p-4 bg-white" onSubmit={handleSubmit}>
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <h4 className="mb-4">Basic Information</h4>
          <div className="row mb-3">
            <div className="col-md-6">
              <label htmlFor="packageName" className="form-label my-2">
                Package Name *
              </label>
              <input
                type="text"
                className="form-control"
                id="packageName"
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6 ">
              <label htmlFor="packagePrice" className="form-label my-2">
                Price (USD) *
              </label>
              <input
                type="text"
                className="form-control"
                id="packagePrice"
                value={packagePrice}
                onChange={(e) => setPackagePrice(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col-md-6">
              <label htmlFor="validity" className="form-label my-2">
                Validity *
              </label>
              <input
                type="text"
                className="form-control"
                id="validity"
                value={validity}
                onChange={(e) => setValidity(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label htmlFor="validityUnit" className="form-label d-block my-2">
                Unit
              </label>
              <select
                className="form-select"
                id="validityUnit"
                value={validityUnit}
                onChange={(e) => setValidityUnit(e.target.value)}
                required
              >
                <option value="Days">Days</option>
                <option value="Weeks">Weeks</option>
                <option value="Months">Months</option>
                <option value="Years">Years</option>
              </select>
            </div>
          </div>

          <div className="row mb-3 ">
            <div className="col-md-6">
              <label htmlFor="blogPost" className="form-label my-2">
                AI Blog Creation *
              </label>
              <input
                type="text"
                className="form-control"
                id="blogPost"
                value={blogPost}
                onChange={(e) => setBlogPost(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label htmlFor="videoCreation" className="form-label my-2">
                Video Auto-Posting *
              </label>
              <input
                type="text"
                className="form-control"
                id="videoCreation"
                value={videoCreation}
                onChange={(e) => setVideoCreation(e.target.value)}
              />
            </div>
          </div>

          <div className="row mb-4">
            <div className="col-md-6">
              <label htmlFor="leadFlowAutomation" className="form-label my-2">
                Lead Flow Automation *
              </label>
              <input
                type="text"
                className="form-control"
                id="leadFlowAutomation"
                value={leadFlowAutomation}
                onChange={(e) => setLeadFlowAutomation(e.target.value)}
                required
              />
            </div>
          </div>

          {[
            {
              id: 'socialMediaAutomation',
              label: 'SocialMedia Automation',
              checked: featureSelections.socialMediaAutomationChecked,
              onChange: (e) =>
                handleCheckboxChange('socialMediaAutomationChecked', e.target.checked),
              value: seamlessIntegration,
              setValue: setSocialMediaAutomation,
            },
            {
              id: 'keywordResearch',
              label: 'AI-Powered Keyword Research',
              checked: featureSelections.keywordResearchChecked,
              onChange: (e) => handleCheckboxChange('keywordResearchChecked', e.target.checked),
              value: keywordResearch,
              setValue: setKeywordResearch,
            },
            {
              id: 'seamlessIntegration',
              label: 'Seamless Integration (7000+ apps)',
              checked: featureSelections.seamlessIntegrationChecked,
              onChange: (e) => handleCheckboxChange('seamlessIntegrationChecked', e.target.checked),
              value: seamlessIntegration,
              setValue: setSeamlessIntegration,
            },
            {
              id: 'performanceTesting',
              label: 'Website Performance Testing',
              checked: featureSelections.performanceTestingChecked,
              onChange: (e) => handleCheckboxChange('performanceTestingChecked', e.target.checked),
              value: performanceTesting,
              setValue: setPerformanceTesting,
            },
            {
              id: 'analyticsDashboard',
              label: 'Unified Analytics Dashboard',
              checked: featureSelections.analyticsDashboardChecked,
              onChange: (e) => handleCheckboxChange('analyticsDashboardChecked', e.target.checked),
              value: analyticsDashboard,
              setValue: setAnalyticsDashboard,
              options: ['Unlimited Potential', 'Custom Option'],
            },
          ].map(
            ({
              id,
              label,
              checked,
              onChange,
              value,
              setValue,
              options = ['Unlimited Potential'],
            }) => (
              <div className="d-flex flex-row align-items-center my-2" key={id}>
                <input
                  type="checkbox"
                  className="form-check-input"
                  id={id}
                  checked={checked}
                  onChange={onChange}
                />

                <div className="col-md-6 ">
                  <label htmlFor={id} className="form-label my-0">
                    {label}
                  </label>
                </div>
                <div className="col-md-5">
                  <select
                    className="form-select"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    disabled={!checked}
                  >
                    {options.map((opt) => (
                      <option value={opt} key={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ),
          )}

          <div className="d-flex flex-row justify-content-end gap-2 mt-4">
            <button className="btn-db m-0" type="submit" disabled={loading}>
              <AiFillSave className="me-1" />
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button className="btn-db m-0" type="button" onClick={handleBack}>
              <RxCross2 className="me-1" />
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PackageManagerAddForm
