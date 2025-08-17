import React, { useState , useEffect } from 'react'
import { saveSingleContact } from '../../../services/LeadService/ContactService'

const CreateSingleContact = ({ show, handleClose, folderName, }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    sms: '',
    landlineNumber: '',
    whatsapp: '',
    company: '',
    businessDomain: '',
    address: '',
    folderName: folderName,
  })

  

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const result = await saveSingleContact(formData)
      alert('Contact saved successfully!')
     
      handleClose()
    } catch (error) {
      console.error(error)
      alert(error.message || 'Failed to save contact')
    }
  }

  return (
    <div className={`schedule-panel ${show ? 'open' : ''}`} style={{ overflowX: 'hidden' }}>
      <form onSubmit={handleSubmit}>
        <div className="panel-header d-flex justify-content-between align-items-center px-3 py-2 bg-light">
          <h5 className="my-4">Create a Contact</h5>
          <button type="button" className="btn-close" onClick={handleClose}></button>
        </div>

        <div className="panel-body px-3 py-">
          {[
            { label: 'First Name', name: 'firstName' },
            { label: 'Last Name', name: 'lastName' },
            { label: 'Email', name: 'email' },
            { label: 'SMS', name: 'sms' },
            { label: 'Landline Number', name: 'landlineNumber' },
            { label: 'WhatsApp', name: 'whatsapp' },
            { label: 'Company', name: 'company' },
            { label: 'Business Domain', name: 'businessDomain' },
            { label: 'Address', name: 'address' },
            { label: 'Folder Name', name: 'folderName' },
          ].map((field) => (
            <div key={field.name} className="">
              <label htmlFor={field.name} className="form-label">
                {field.label}
              </label>
              <input
                type="text"
                className="form-control"
                id={field.name}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder={`Enter ${field.label}`}
                required={field.name === 'folderName'}
              />
            </div>
          ))}

          <button type="submit" className="btn-db">
            Create
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateSingleContact
