import React, { useState, useEffect, useRef } from 'react'
import Logo from '../../../assets/images/logo2.png'
import { Link, useNavigate } from 'react-router-dom'
import { industryOptions, targetAudienceOptions } from '../data/industryTypeData'
import { saveBusinessInfo } from '../../services/onBoarding/businessProfileApi'
import { userToken } from '../../../slice/authSlice'
import { useDispatch } from 'react-redux'
import { saveLeadPrompt } from '../../services/LeadService/LeadPrompt'

const BusinessInfo = () => {
  const dispatch = useDispatch()
  const [industryType, setIndustryType] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [targetAudience, setTargetAudience] = useState([])
  const [targetNicheInput, setTargetNicheInput] = useState('')
  const [targetNiche, setTargetNiche] = useState([])
  const [locationInput, setLocationInput] = useState('')
  const [location, setLocation] = useState([])
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const navigate = useNavigate()
  const dropdownRef = useRef(null)

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search)
    const token = queryParams.get('token')

    if (token) {
      localStorage.setItem('token', token)
      dispatch(userToken(token))
    } else {
      dispatch(userToken(token))
    }

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [navigate, dispatch])

  const handleTargetAudienceChange = (e) => {
    const { value, checked } = e.target
    setTargetAudience((prev) =>
      checked ? [...prev, value] : prev.filter((item) => item !== value),
    )
  }

  const generatePrompt = (targetAudience, targetNiche, location) => {
    // Generate the prompt string
    return ` Generate 50 authentic and realistic professional profiles of ${targetAudience.join(', ')} in the ${targetNiche.join(', ')} niche from ${location.join(', ')}.
Each profile must strictly meet the following criteria:
- Use only realistic names, companies, websites, phone numbers, and email addresses.
- Email addresses must match the company domain or be from: @gmail.com, @yahoo.com, @outlook.com, @mail.com, or @rediffmail.com.
- Do not include any profile without a valid email address.
- Do not include any placeholder text or filler content.

 Output exactly one CSV table, including only the following columns in this **exact order**:
"Full Name","Company Name","Company Domain","Phone Number","Email Address","Location"

 Important formatting rules:
- Enclose any field containing commas in **double quotes**.
- Do not add any explanation or commentary.
- Do not include extra columns.
- Return only the raw CSV content.

Begin the output with the header row exactly as listed.

    `
  }

  const handleSaveBusinessInfo = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    try {
      await saveBusinessInfo(
        companyName,
        industryType,
        targetAudience,
        targetNiche,
        location,
        token,
      )

      const generatedPrompt = generatePrompt(targetAudience, targetNiche, location)
      setTimeout(async () => {
        await saveLeadPrompt(generatedPrompt)
      }, 0)

      navigate('/business-domain')
    } catch (error) {
      console.log('Error while saving business info:', error)
    }
  }
  const handleRemoveItem = (index, setList) => {
    setList((prev) => prev.filter((_, i) => i !== index))
  }

  const handleAddItem = (input, setInput, list, setList) => {
    const trimmed = input.trim()
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed])
    }
    setInput('')
  }
  return (
    <div>
      <div className="container-fluid  mt-2 d-flex align-items-center mx-auto auth px-0">
        <div className="row w-100 d-flex flex-column mx-auto mx-0">
          <div className="col-lg-4 col-md-6 col-sm-8 mx-auto pt-5">
            <div className="auth-form-light text-left py-5 px-4 px-sm-5 my-4">
              <div className="brand-logo">
                <img src={Logo} alt="logo" className="d-flex mx-auto" />
              </div>
              <h5>Tell Us About Your Business</h5>
              <h6 style={{ textAlign: 'justify' }} className="fw-normal">
                Please provide a few quick details to help us better understand your business and
                audience.
              </h6>
              <form className="pt-3" onSubmit={handleSaveBusinessInfo}>
                <div className="form-group d-flex flex-row">
                  <input
                    required
                    type="text"
                    name="companyName"
                    value={companyName}
                    placeholder="Company name"
                    className="form-control form-control-lg"
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div className="form-group d-flex flex-row">
                  <select
                    required
                    name="industryType"
                    value={industryType}
                    className="form-control form-control-lg"
                    id="industryChooser-editLocationForm"
                    onChange={(e) => setIndustryType(e.target.value)}
                  >
                    <option value="">Select Industry</option>
                    {industryOptions.map((option) => (
                      <option key={option.value} value={option.label}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" ref={dropdownRef}>
                  <div className="dropdown">
                    <button
                      type="button"
                      className="form-control form-control-lg dropdown-toggle"
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                    >
                      {' '}
                      {targetAudience.length > 0 ? targetAudience[0] : 'Select Target Audience'}
                      {/* {targetAudience.length > 0
                        ? targetAudience.join(', ')
                        : 'Select Target Audience'} */}
                    </button>

                    {dropdownOpen && (
                      <div
                        className="dropdown-menu show w-100 p-2"
                        style={{ maxHeight: '200px', overflowY: 'auto' }}
                      >
                        {targetAudienceOptions.map((option) => (
                          <div key={option.id} className="form-check">
                            <input
                              type="checkbox"
                              id={`target-${option.id}`}
                              value={option.value}
                              checked={targetAudience.includes(option.value)}
                              className="form-check-input"
                              onChange={handleTargetAudienceChange}
                            />
                            <label
                              htmlFor={`target-${option.id}`}
                              className="mt-2 form-check-label"
                            >
                              {option.value}
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-group ">
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    {targetNiche.map((item, index) => (
                      <div key={index} className="badge bg-secondary d-flex align-items-center">
                        {item}
                        <span
                          className="ms-2"
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleRemoveItem(index, setTargetNiche)}
                        >
                          ×
                        </span>
                      </div>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={targetNicheInput}
                    placeholder="Target Niche: (e.g., Plumber, Electrician, Contractor)"
                    className="form-control form-control-lg"
                    onChange={(e) => setTargetNicheInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault()
                        handleAddItem(
                          targetNicheInput,
                          setTargetNicheInput,
                          targetNiche,
                          setTargetNiche,
                        )
                      }
                    }}
                  />
                </div>

                {/* Location Tags Input */}
                <div className="form-group">
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    {location.map((item, index) => (
                      <div key={index} className="badge bg-secondary d-flex align-items-center">
                        {item}
                        <span
                          className="ms-2"
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleRemoveItem(index, setLocation)}
                        >
                          ×
                        </span>
                      </div>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={locationInput}
                    placeholder="Location: (e.g., City, State, Country)"
                    className="form-control form-control-lg"
                    onChange={(e) => setLocationInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault()
                        handleAddItem(locationInput, setLocationInput, location, setLocation)
                      }
                    }}
                  />
                </div>
                <button
                  type="submit"
                  className="mt-3 btn btn-block btn-primary btn-lg font-weight-medium auth-form-btn"
                >
                  SUBMIT
                </button>

                <div className="text-center mt-4 font-weight-light">
                  <Link to="/help-center-page" target="_blank" className="text-color">
                    Need help ?
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BusinessInfo
