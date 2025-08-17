import React, { useState, useEffect, useRef } from 'react'
import { Form } from 'react-bootstrap'
import parse from 'html-react-parser'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'

const CompanyProfileForm = ({
  companyName,
  setCompanyName,
  aboutBusiness,
  setAboutBusiness,
  saveProfile,
}) => {
  const handleContentEditableChange = (event) => {
    setAboutBusiness(event.target.innerText)
  }

  const [isEditing, setIsEditing] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const editorRef = useRef(null)

  const debouncedSave = (() => {
    let timer
    return (callback, delay) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        callback()
      }, delay)
    }
  })()

  const saveData = async () => {
    setIsSaving(true)
    setSaveError(null)

    try {
      await saveProfile()
      setIsSaving(false)
    } catch (error) {
      setSaveError('Failed to save. Please try again.')
      setIsSaving(false)
    }
  }

  const handleBlur = (event) => {
    const quillContainer = editorRef.current?.querySelector('.ql-container');
    const toolbarContainer = editorRef.current?.querySelector('.ql-toolbar');

    // Avoid blur if focus is moving to the toolbar or staying within the editor
    if (
      quillContainer?.contains(event.relatedTarget) ||
      toolbarContainer?.contains(event.relatedTarget)
    ) {
      return;
    }

    setIsEditing(false);
    saveData();
  };
  

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'], // Formatting options
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ script: 'sub' }, { script: 'super' }], // Subscript/Superscript
      [{ indent: '-1' }, { indent: '+1' }], // Indent options
      [{ size: ['small', false, 'large', 'huge'] }], // Font size
      [{ align: [] }], // Align text
      ['link', 'image'], // Add links/images
      ['clean'], // Remove formatting
    ],
  }
  return (
    <div className="cardd m-3 p-3 inside-page-bg flex-grow-1 border rounded ">
      <div className="card-bodyy">
        <h4 className="card-title mb-3">Company Profile</h4>
        <p className="card-description mb-0">
          Fritado leverages your business name and description to craft pertinent content.
        </p>
        <form className="forms-sample">
          <div className="row">
            <div className="col-12 ">
              <Form.Group>
                <label htmlFor="companyName mt-0">Company Name</label>
                <Form.Control
                  type="text"
                  name="companyName"
                  value={companyName}
                  onBlur={handleBlur}
                  onChange={(e) => setCompanyName(e.target.value)}
                  id="companyName"
                  className="form-control"
                  placeholder="Company Name"
                />
              </Form.Group>
            </div>
            <div className="col-12 col-md-12 ">
              {/* <Form.Group>
                <label htmlFor="aboutBusiness mt-0">Description</label>
                <div
                  contentEditable
                  onInput={handleContentEditableChange}
                  className="form-control"
                  onBlur={handleBlur}
                  id="aboutBusiness"
                  style={{
                    minHeight: '120px',
                    padding: '12px',
                    border: '1px solid #ced4da',
                    borderRadius: '4px',
                    fontSize: '14px',
                    lineHeight: '1.5',
                    backgroundColor: 'white',
                    outline: 'none',
                    overflowY: 'auto',
                  }}
                >
                  {aboutBusiness && parse(aboutBusiness)}
                 
                </div>
              </Form.Group> */}
             <Form.Group>
                <label htmlFor="aboutBusiness mt-0">Description</label>
                {!isEditing ? (
                  // Display mode
                  <div
                    onClick={() => setIsEditing(true)} // Enter edit mode on click
                    style={{
                      minHeight: '120px',
                      padding: '12px',
                      border: '1px solid #ced4da',
                      borderRadius: '4px',
                      fontSize: '14px',
                      lineHeight: '1.5',
                      backgroundColor: 'white',
                      cursor: 'pointer',
                      overflowY: 'auto',
                    }}
                    dangerouslySetInnerHTML={{ __html: aboutBusiness }}
                  />
                ) : (
                  // Editor mode
                  <div ref={editorRef}>
                    <ReactQuill
                      value={aboutBusiness}
                      onChange={setAboutBusiness}
                      onBlur={handleBlur}
                      modules={quillModules}
                      theme="snow"
                      style={{
                        minHeight: '120px',
                        paddingBottom: '20px',
                        backgroundColor: 'white',
                      }}
                    />
                  </div>
                )}
              </Form.Group>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CompanyProfileForm
