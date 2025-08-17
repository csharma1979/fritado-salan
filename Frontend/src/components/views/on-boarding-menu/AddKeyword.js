import React, { useState, useEffect, useRef } from 'react'
import { IoMdClose } from 'react-icons/io'
import { TiLockClosedOutline } from 'react-icons/ti'
import axios from 'axios'
import { FaSearch } from 'react-icons/fa'
import { toast } from 'react-hot-toast'

const AddKeyword = ({ OncloseModal, createNewKeyword }) => {
  const modalRef = useRef()
  const [keyword, setKeyword] = useState('')
  const [searchVolume, setSearchVolume] = useState(null)
  const [competitionLevel, setCompetitionLevel] = useState(null)
  const [error, setError] = useState('')

  const closeModal = (e) => {
    if (modalRef.current === e.target || e.target.closest('.close-btn')) {
      OncloseModal()
    }
  }

  const analyzeKeyword = async (keyword) => {
    try {
      const openAISecretKey = process.env.OPENAI_SECRET_KEY
      const prompt = `
      You are an SEO expert. Provide the following details for the keyword: "${keyword}":
      Search Volume (numeric) and Competition Level (Low, Medium, High).
      Provide the data clearly and concisely in this format:
      Search Volume: [number] Competition Level: [Low|Medium|High]
      `

      const data = {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.5,
        max_tokens: 100,
        top_p: 1.0,
        frequency_penalty: 0.52,
        presence_penalty: 0.5,
        stop: ['\n'],
      }

      const url = 'https://api.openai.com/v1/chat/completions'
      const response = await axios.post(url, data, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAISecretKey}`,
        },
      })

      const messageContent = response.data.choices[0].message.content

      const regex = /Search Volume: ([\d,]+)\s*Competition Level: (Low|Medium|High)/

      const match = messageContent.match(regex)

      if (match) {
        setSearchVolume(parseInt(match[1].replace(/,/g, ''), 10)) // Remove commas and parse as number
        setCompetitionLevel(match[2])
      } else {
        setError('Failed to extract keyword data. Please try again.')
      }
    } catch (error) {
      console.error('Error analyzing keyword:', error)
    }
  }

  const handleSearch = async () => {
    if (!keyword.trim()) {
      setError('Keyword cannot be empty.')
      return
    }
    setError('')
    setSearchVolume(null)
    setCompetitionLevel(null)
    await analyzeKeyword(keyword)
  }

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        throw new Error('Token not found')
      }
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
      const response = await axios.post(
        `${process.env.REACT_APP_BASE_URL}/api/businessProfile/create-single-keywords`,

        {
          newKeyword: keyword,
          searchVolume,
          competitionLevel,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )
      if (response.data.success) {
        toast.success('Keyword saved successfully!')
        setKeyword('')
        setSearchVolume('')
        setCompetitionLevel('')
        OncloseModal()
      }
    } catch (error) {
      console.log(error)
      toast.error(error.response.data.message)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (keyword.trim() === '') {
      return
    }
    createNewKeyword(keyword)
    setKeyword('')
  }
  useEffect(() => {
    document.body.style.overflowY = 'hidden'
    return () => {
      document.body.style.overflowY = 'scroll'
    }
  }, [])

  return (
    <div className=" ">
      <div className="modal-wrapper" ref={modalRef} onClick={closeModal}></div>
      <div className="modal-box modal-container ">
        <button
          onClick={closeModal}
          className="close-btn position-absolute top-0 end-0 p-3"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <IoMdClose size={25} style={{ color: '#2f82a2db' }} />
        </button>

        <div className=" d-flex flex-column p-4">
          <h5 className="">ADD KEYWORD</h5>
          <div className="position-relative">
            <input
              type="text"
              placeholder="Enter a new keyword"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="px-3 border rounded mt-2 w-100"
            />
            <span
              onClick={handleSearch}
              className="position-absolute"
              style={{ top: '20px', right: '10px' }}
            >
              <FaSearch size={26} />
            </span>
          </div>

          {error && <div style={{ color: 'red' }}>{error}</div>}

          <div className="mt-4 d-flex flex-column justify-content-center align-items-center">
            <h3>Keyword insights</h3>
            <div className="d-flex flex-row gap-4">
              <div className="d-flex flex-column">
                <span> Search Volume </span>
                <strong className="text-center"> {searchVolume}</strong>
              </div>
              <div className="d-flex flex-column">
                <span>Competition Level </span>
                <strong className="text-center">{competitionLevel}</strong>
              </div>
            </div>
            <button onClick={handleSave} className="btn-db">
              Add Keyword
            </button>
          </div>
        </div>
        <div className="modal-footer border-bottom-rounded">
          <TiLockClosedOutline size={18} />
          This window is secured with 256 bit encryption
        </div>
      </div>
    </div>
  )
}

export default AddKeyword

// to be done-> high-green , medium-orange , low-red
