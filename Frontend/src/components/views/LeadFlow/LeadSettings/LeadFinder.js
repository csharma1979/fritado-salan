import React, { useState, useEffect } from 'react'
import {
  saveLeadPrompt,
  getUserLeadPrompts,
  deleteLeadPrompt,
} from '../../../services/LeadService/LeadPrompt'
import { IoSearchOutline } from 'react-icons/io5'
import { BsStars } from 'react-icons/bs'

const LeadFinder = () => {
  const [generatedPrompt, setGeneratedPrompt] = useState('')
  const [savedPrompts, setSavedPrompts] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!generatedPrompt.trim()) return
    try {
      setLoading(true)
      const res = await saveLeadPrompt(generatedPrompt)
      const newPrompt = res.data.leadPrompt
      setSavedPrompts((prev) => [{ leadPrompt: newPrompt, _id: res.data._id }, ...prev])
      setGeneratedPrompt('')
    } catch (error) {
      console.error('Error saving prompt:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSavedPrompts = async () => {
    try {
      setLoading(true)
      const res = await getUserLeadPrompts()
      setSavedPrompts(res.leadPrompt)
    } catch (error) {
      console.error('Error fetching prompts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePrompt = async (id) => {
    if (!window.confirm('Are you sure you want to delete this prompt?')) return

    try {
      setLoading(true)
      await deleteLeadPrompt(id)
      setSavedPrompts((prev) => prev.filter((p) => p._id !== id))
    } catch (error) {
      console.error('Error deleting prompt:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSavedPrompts()
  }, [])
  return (
    <div className="container">
      <div className=" page-height  d-flex flex-column bg-white border p-4">
        <h3 className="text-center py-3">Start your search with AI</h3>
        <div className="position-relative">
          <span className="position-absolute ps-2 pe-4 " style={{ paddingTop: '0.8rem' }}>
            <IoSearchOutline size={20} />
          </span>
          <input
            type="text"
            name="generatedPrompt"
            value={generatedPrompt}
            onChange={(e) => setGeneratedPrompt(e.target.value)}
            placeholder="  E.g Engineers in New York in software companies with more than 500 employees"
            className="rounded border px-4 w-100"
          />
          <span
            className="bg-primary rounded position-absolute gap-3 "
            style={{ right: '0%', padding: '0.8rem' }}
            onClick={handleSubmit}
          >
            <BsStars size={20} />
            AI Search
          </span>
        </div>

        <div className="my-4 d-flex flex-column gap-4 ">
          {loading ? (
            <p>Loading prompts...</p>
          ) : savedPrompts.length === 0 ? (
            <p>No prompts found.</p>
          ) : (
            savedPrompts.map((promptObj) => (
              <div key={promptObj._id} className=" d-flex p-3 rounded fw-bold text-muted border">
                <div className="">{promptObj.leadPrompt}</div>
                <div>
                  {' '}
                  {/* <button className="" onClick={() => handleDeletePrompt(promptObj._id)}>
                    delete
                  </button>{' '} */}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default LeadFinder
