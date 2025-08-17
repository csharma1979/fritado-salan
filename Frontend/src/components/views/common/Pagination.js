import React, { useState , useEffect } from 'react'
import { MdChevronLeft, MdChevronRight } from 'react-icons/md'

const Pagination = ({
  totalResults = 200,
  initialResultsPerPage = 10,
  currentPage,
  onPageChange,
  onResultsPerPageChange,
}) => {
  const [resultsPerPage, setResultsPerPage] = useState(initialResultsPerPage)

  useEffect(() => {
    onResultsPerPageChange(resultsPerPage);
    onPageChange(1); // Reset to page 1 when results per page changes
  }, [resultsPerPage]);

  const totalPages = Math.ceil(totalResults / resultsPerPage)

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) onPageChange(newPage)
  }

  const handleResultsPerPageChange = (e) => {
    const newResultsPerPage = parseInt(e.target.value, 10)
    setResultsPerPage(newResultsPerPage)
   // onResultsPerPageChange(newResultsPerPage)
  }

  const startResult = (currentPage - 1) * resultsPerPage + 1
  const endResult = Math.min(currentPage * resultsPerPage, totalResults)

  return (
    <div className="w-100 d-flex flex-row justify-content-between align-items-center">
      <div className="d-flex flex-row justify-content-between align-items-center border p-3 bg-white mt-2 w-100">
        {/* left section */}
        <div className="d-flex  flex-row gap-1">
          <span className=" py-1 align-self-center">
            {' '}
            Results: {startResult}-{endResult} of {totalResults}
          </span>
          <select
            className="border px-2 py-1 rounded mx-1 align-self-center"
            value={resultsPerPage}
            onChange={handleResultsPerPageChange}
          >
            <option>10</option>
            <option>20</option>
            <option>30</option>
            <option>40</option>
          </select>
        </div>
        {/* right section */}
        <div className="d-flex flex-row ">
          <span
            className={`border px-2 py-1 rounded mx-1 align-self-center ${
              currentPage === 1 ? 'text-muted' : ''
            }`}
            onClick={() => handlePageChange(currentPage - 1)}
            style={{ cursor: currentPage > 1 ? 'pointer' : 'not-allowed' }}
          >
            <MdChevronLeft size={20} />
          </span>
          
          {[...Array(totalPages)].map((_, index) => {
            const page = index + 1
            if (
              page === 1 ||
              page === totalPages ||
              (page >= currentPage - 1 && page <= currentPage + 1)
            ) {
              return (
                <span
                  key={page}
                  className={`border px-2 py-1 rounded mx-1 align-self-center ${
                    currentPage === page ? 'text-white' : ''
                  }`}
                  onClick={() => handlePageChange(page)}
                  style={{
                    backgroundColor: currentPage === page ? '#004a66' : 'transparent',
                    color: currentPage === page ? 'white' : 'black',
                    cursor: 'pointer',
                  }}
                >
                  {page}
                </span>
              )
            }
            if (page === currentPage - 2 || page === currentPage + 2) {
              return (
                <span key={page} className="border px-2 py-1 rounded mx-1 align-self-center">
                  ...
                </span>
              )
            }
            return null
          })}

          <span
            className={`border px-2 py-1 rounded mx-1 align-self-center ${
              currentPage === totalPages ? 'text-muted' : ''
            }`}
            onClick={() => handlePageChange(currentPage + 1)}
            style={{ cursor: currentPage < totalPages ? 'pointer' : 'not-allowed' }}
          >
            <MdChevronRight size={20} />
          </span>
        </div>
      </div>
    </div>
  )
}

export default Pagination
