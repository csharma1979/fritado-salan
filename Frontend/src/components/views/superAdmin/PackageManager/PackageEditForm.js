import React, { useEffect, useState } from 'react'
import { packageUpdate } from '../../../services/Subscription/PackageManagerService'

const PackageEditForm = ({ onCloseModal, initialPackage, onUpdatePackage }) => {
  const [packageName, setPackageName] = useState(initialPackage ? initialPackage.packageName : '')
  const [packagePrice, setPackagePrice] = useState(
    initialPackage ? initialPackage.packagePrice : '',
  )
  const [validity, setValidity] = useState(
    initialPackage ? initialPackage.validity.split(' ')[0] : '',
  )
  const [validityUnit, setValidityUnit] = useState(
    initialPackage && initialPackage.validity ? initialPackage.validity.split(' ')[1] : 'Days',
  )
  const [blogPost, setBlogPost] = useState(initialPackage ? initialPackage.blogPost : '')
  const [leadFlowAutomation, setLeadFlowAutomation] = useState(
    initialPackage ? initialPackage.leadFlowAutomation : '',
  )
  const [keywordResearch, setKeywordResearch] = useState(
    initialPackage ? initialPackage.keywordResearch : '',
  )
  const [socialMediaAutomation, setSocialMediaAutomation] = useState(
    initialPackage ? initialPackage.socialMediaAutomation : '',
  )
  const [seamlessIntegration, setSeamlessIntegration] = useState(
    initialPackage ? initialPackage.seamlessIntegration : 'Unlimited Potential',
  )
  const [performanceTesting, setPerformanceTesting] = useState(
    initialPackage ? initialPackage.performanceTesting : 'Unlimited Potential',
  )
  const [analyticsDashboard, setAnalyticsDashboard] = useState(
    initialPackage ? initialPackage.analyticsDashboard : 'Unlimited Potential',
  )
  const [videoCreation, setVideoCreation] = useState(
    initialPackage ? initialPackage.videoCreation : '',
  )

  // State for checkboxes
  const [featureSelections, setFeatureSelections] = useState({
    keywordResearchChecked: !!initialPackage?.keywordResearch,
    seamlessIntegrationChecked: !!initialPackage?.seamlessIntegration,
    performanceTestingChecked: !!initialPackage?.performanceTesting,
    analyticsDashboardChecked: !!initialPackage?.analyticsDashboard,
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (initialPackage) {
      setPackageName(initialPackage.packageName)
      setPackagePrice(initialPackage.packagePrice)
      setBlogPost(initialPackage.blogPost)
      setLeadFlowAutomation(initialPackage.leadFlowAutomation)
      setKeywordResearch(initialPackage.keywordResearch)
      setSocialMediaAutomation(initialPackage.socialMediaAutomation)
      setSeamlessIntegration(initialPackage.seamlessIntegration || 'Unlimited Potential')
      setPerformanceTesting(initialPackage.performanceTesting || 'Unlimited Potential')
      setAnalyticsDashboard(initialPackage.analyticsDashboard || 'Unlimited Potential')
      setVideoCreation(initialPackage.videoCreation || '')
      setFeatureSelections({
        keywordResearchChecked: !!initialPackage?.keywordResearch,
        seamlessIntegrationChecked: !!initialPackage?.seamlessIntegration,
        performanceTestingChecked: !!initialPackage?.performanceTesting,
        analyticsDashboardChecked: !!initialPackage?.analyticsDashboard,
      })
    }
  }, [initialPackage])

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
      leadFlowAutomation,
      keywordResearch: featureSelections.keywordResearchChecked ? keywordResearch : null,
      socialMediaAutomation,
      seamlessIntegration: featureSelections.seamlessIntegrationChecked
        ? seamlessIntegration
        : null,
      performanceTesting: featureSelections.performanceTestingChecked ? performanceTesting : null,
      analyticsDashboard: featureSelections.analyticsDashboardChecked ? analyticsDashboard : null,
      videoCreation,
    }

    try {
      const packageId = initialPackage.packageId
      await packageUpdate(packageId, requestBody)
      setSuccess('Package updated successfully!')
      onUpdatePackage({ ...requestBody, packageId })
      // onUpdatePackage(requestBody)
      onCloseModal()
    } catch (error) {
      setError('Error while saving package. Please try again.')
      console.error('Error while saving package:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="">
      <div className="modal-header">
        <h5 className="modal-title">Edit Package</h5>
        <button type="button" className="btn-close" onClick={onCloseModal}></button>
      </div>
      <div className="modal-body">
        <form className="" onSubmit={handleSubmit}>
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          {/* Package Name and Price */}
          <div className="row">
            <div className="col">
              <label htmlFor="packageName" className="form-label">
                Package name *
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
            <div className="col">
              <label htmlFor="packagePrice" className="form-label">
                Price - USD *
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

          {/* Validity */}
          <div className="row mb-3 align-items-center">
            <div className="col">
              <label htmlFor="validity" className="form-label">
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
            <div className="col">
              <div style={{ marginTop: '3.5rem' }}>
                <select
                  className="form-control"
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
          </div>

          {/* Blog Post */}
          <div className="row mb-3">
            <div className="col">
              <label htmlFor="blogPost" className="form-label">
                AI-Driven Blog Creation and Hassle-Free Posting *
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
            <div className="col">
              <label htmlFor="leadFlowAutomation" className="form-label">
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
          {/*video creation*/}
          <div className="row mb-3">
            <div className="col">
              <label htmlFor="videoCreation" className="form-label">
                Effortless Video Creation and Instant Auto-Posting *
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
          {/*social media automation*/}
          <div className="row mb-3">
            <div className="col">
              <label htmlFor="keywordResearch" className="form-label">
                AI-Powered Keyword Research
              </label>
              <input
                type="text"
                placeholder="enter value"
                className="form-control"
                value={keywordResearch}
                onChange={(e) => setKeywordResearch(e.target.value)}
                disabled={!featureSelections.keywordResearchChecked}
              />
            </div>
          </div>

          <div className="row mb-3">
            <div className="col">
              <label htmlFor="socialMediaAutomation" className="form-label">
                Smart Social Media Automation for Brand Growth *
              </label>
              <input
                type="text"
                className="form-control"
                id="socialMediaAutomation"
                value={socialMediaAutomation}
                onChange={(e) => setSocialMediaAutomation(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex flex-row align-items-center mt-3">
            <div className="">
              <input
                type="checkbox"
                className="form-check-input"
                id="seamlessIntegration"
                checked={featureSelections.seamlessIntegrationChecked}
                onChange={(e) =>
                  handleCheckboxChange('seamlessIntegrationChecked', e.target.checked)
                }
              />
            </div>

            <label htmlFor="seamlessIntegration" className="form-label my-0">
              Seamless Integration with 7000+ Applications
            </label>

            {/* <div className="col">
              <select
                className="form-control"
                value={seamlessIntegration}
                onChange={(e) => setSeamlessIntegration(e.target.value)}
                disabled={!featureSelections.seamlessIntegrationChecked}
              >
                <option value="Unlimited Potential">Unlimited Potential</option>
              </select>
            </div> */}
          </div>

          <div className="d-flex flex-row align-items-center mt-3">
            <div className="">
              <input
                type="checkbox"
                className="form-check-input"
                id="performanceTesting"
                checked={featureSelections.performanceTestingChecked}
                onChange={(e) =>
                  handleCheckboxChange('performanceTestingChecked', e.target.checked)
                }
              />
            </div>

            <label htmlFor="performanceTesting" className="form-label my-0">
              Website Performance Testing and Monitoring
            </label>

            {/* <div className="col">
              <select
                className="form-control"
                value={performanceTesting}
                onChange={(e) => setPerformanceTesting(e.target.value)}
                disabled={!featureSelections.performanceTestingChecked}
              >
                <option value="Unlimited Potential">Unlimited Potential</option>
              </select>
            </div> */}
          </div>

          <div className="d-flex flex-row align-items-center mt-3">
            <div className="">
              <input
                type="checkbox"
                className="form-check-input"
                id="analyticsDashboard"
                checked={featureSelections.analyticsDashboardChecked}
                onChange={(e) =>
                  handleCheckboxChange('analyticsDashboardChecked', e.target.checked)
                }
              />
            </div>

            <label htmlFor="analyticsDashboard" className="form-label my-0">
              Unified Analytics Dashboard
            </label>

            {/* <div className="col">
              <select
                className="form-control"
                value={analyticsDashboard}
                onChange={(e) => setAnalyticsDashboard(e.target.value)}
                disabled={!featureSelections.analyticsDashboardChecked}
              >
                <option value="Unlimited Potential">Unlimited Potential</option>
              </select>
            </div> */}
          </div>

          <div className="d-flex justify-content-end">
            <button type="button" className="btn-db " onClick={handleSubmit} disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PackageEditForm
