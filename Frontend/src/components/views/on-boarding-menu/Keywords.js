import React, { useEffect, useState } from 'react'
import { MdAdd } from 'react-icons/md'
import { RiArrowUpDownLine } from 'react-icons/ri'
import AddKeyword from './AddKeyword'
import OnBoardingMenu from './OnBoardingMenu'
import { MdDeleteForever } from 'react-icons/md'
import {
  getKeyWords,
  deleteKeyWord,
  createSingleKeyword,
} from '../../services/onBoarding/KeywordApi'
import Pagination from '../common/Pagination'
const Keywords = () => {
  const [showModal, setShowModal] = useState(false)
  const [keywords, setKeywords] = useState([])
  const [filterVal, setFilterVal] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [resultsPerPage, setResultsPerPage] = useState(10)

  useEffect(() => {
    getAllKeywords()
  }, [])

  const getAllKeywords = async () => {
    try {
      const keywordsData = await getKeyWords()
      if (keywordsData && keywordsData.length > 0) {
        setKeywords(keywordsData)
      } else {
        console.error('No keywords found in the response data')
      }
    } catch (error) {
      console.error('Error while fetching Keywords data', error)
    }
  }

  const deleteEachKeyword = async (keywordToDelete) => {
    try {
      const deleteSuccess = await deleteKeyWord(keywordToDelete)
      if (deleteSuccess) {
        const updatedKeywords = keywords.filter((keyword) => keyword._id !== keywordToDelete._id)
        setKeywords(updatedKeywords)
      }
    } catch (error) {
      console.error('Error deleting keyword:', error)
    }
  }

  const createNewKeyword = async (newKeyword) => {
    try {
      const createdKeyword = await createSingleKeyword(newKeyword)
      if (createdKeyword) {
        setKeywords((prevKeywords) => [...prevKeywords, createdKeyword])
        getAllKeywords()
        setShowModal(false)
      }
    } catch (error) {
      console.error('Error creating keyword:', error)
    }
  }

  const handleFilter = (E) => {
    setCurrentPage(1)
  }

  const totalKeywords = keywords.length
  const paginatedKeywords = keywords.slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage,
  )
  return (
    <div className="container-fluid">
      <OnBoardingMenu />
      <div className="container flex flex-row ">
        <div className="page-height col-12 grid-margin stretch-card">
          <div className="card mb-0 mx-0">
            <div className="card-body">
              <h4 className="">Keywords</h4>
              <p className="card-description mb-0">
                Fritado suggests focusing on easily accessible keywords, considering the popularity
                of your website
              </p>
              <div className="mt-4 pt-3 d-flex flex-column flex-md-row  justify-content-between">
                <div className="flex-grow-1">
                  <input
                    type="search"
                    placeholder="Search"
                    value={filterVal}
                    onChange={(event) => {
                      setFilterVal(event.target.value)
                    }}
                    className="px-4 py-2 border rounded mb-3"
                  />
                </div>
                <button onClick={() => setShowModal(true)} className="btn-db me-2 ">
                  Add{' '}
                  <span>
                    <MdAdd size={26} />
                  </span>
                </button>
              </div>
              {showModal && (
                <div className="modal-overlay">
                  <div className="">
                    <AddKeyword
                      OncloseModal={() => setShowModal(false)}
                      createNewKeyword={createNewKeyword}
                    />
                  </div>
                </div>
              )}

              <div className="table-responsive">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th className="fw-normal">S.no</th>
                      <th className="fw-normal" style={{ paddingLeft: '2.5rem' }}>
                        <span className="pe-2">
                          <RiArrowUpDownLine size={18} />
                        </span>
                        Keyword
                      </th>
                      <th className="fw-normal">
                        <span className="pe-2">
                          <RiArrowUpDownLine size={18} />
                        </span>
                        Search Volume
                      </th>
                      <th className="fw-normal">
                        <span className="pe-2">
                          <RiArrowUpDownLine size={18} />
                        </span>
                        Competition
                      </th>
                      <th className="fw-normal">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedKeywords
                      .filter((keyword) => {
                        const keywordText = keyword.keyword || ''; 
                        return keywordText.toLowerCase().includes(filterVal.toLowerCase());
                      })

                      .map((keyword, index) => (
                        <tr key={index}>
                          <td>{index + 1 + (currentPage - 1) * resultsPerPage}</td>
                          <td>{keyword.keyword}</td>
                          <td>{keyword.searchVolume}</td>
                          <td>{keyword.competitionLevel}</td>
                          <td>
                            <span className="ps-3" onClick={() => deleteEachKeyword(keyword)}>
                              <MdDeleteForever size={22} />
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                <Pagination
                  totalResults={totalKeywords}
                  initialResultsPerPage={resultsPerPage}
                  currentPage={currentPage}
                  onPageChange={(page) => setCurrentPage(page)}
                  onResultsPerPageChange={(newResultsPerPage) => {
                    setResultsPerPage(newResultsPerPage)
                    setCurrentPage(1)
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Keywords
