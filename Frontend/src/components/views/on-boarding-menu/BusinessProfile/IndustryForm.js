import React, { useEffect } from 'react'
import { Form } from 'react-bootstrap'

const IndustryForm = ({ industryType, setIndustryType, industryOptions, handleUpdateIndustry }) => {
  
  console.log("IndustryForm is coming")

  useEffect(() => {
    if (industryType) {
      handleUpdateIndustry()
    }
  }, [industryType, handleUpdateIndustry])

  return (
    <div className="cardd m-3 p-3 inside-page-bg flex-grow-1 border rounded">
      <div className="card-bodyy">
        <h4 className="card-title mb-3">Industry & Sector</h4>
        <p className="card-description mb-0">
        Update the relevant industry sector to enable Fritado to generate industry-specific content for your business.
        </p>
        <form
         //onSubmit={handleSubmit} 
         className="forms-sample">
          <div className="row">
            <div className="col-12">
              <Form.Group>
                <label htmlFor="industryType mt-0">Industry Type</label>
                <Form.Control
                  as="select"
                  name="industryType"
                  value={industryType}
                  onChange={(e) => setIndustryType(e.target.value)}
                  id="industryType"
                  className="form-control"
                  placeholder="Industry"
                >
                  <option value="">Select Industry</option>
                  {industryOptions.map((option) => (
                    <option key={option.value} value={option.label}>
                      {option.label}
                    </option>
                  ))}
                </Form.Control>
              </Form.Group>
            </div>
          </div>
          {/* <button type="submit" className="btn-db me-2 px-4">
            Save
          </button> */}
        </form>
      </div>
    </div>
  )
}

export default IndustryForm
