import React, { useState, useRef, useEffect } from 'react'
import { IoIosArrowDown } from 'react-icons/io'
import { GrPowerReset } from 'react-icons/gr'
import PostDropDown from './PostDropDown'
import { DateRange } from 'react-date-range'

const PostFilter = ({
  postCount,
  onFilterChange,
  onReset,
  startDate,
  endDate,
  onDateRangeChange,
}) => {
  const [activeFilter, setActiveFilter] = useState(null)
  const [selectedSort, setSelectedSort] = useState('Newest')
  const [selectedFilter, setSelectedFilter] = useState('Status')
  const [dateRange, setDateRange] = useState([
    {
      startDate: startDate || null,
      endDate: endDate || null,
      key: 'selection',
    },
  ])
  const datePickerRef = useRef(null)
  const filterOptions = [
    { label: 'Pending', value: 'Pending' },
    { label: 'Approved', value: 'Approved' },
    { label: 'Published', value: 'Published' },
  ]

  const sortOptions = [
    { label: 'Newest', value: 'Newest' },
    { label: 'Oldest', value: 'Oldest' },
  ]

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target)) {
        setActiveFilter(null)
      }
    }
    document.addEventListener('click', handleClickOutside)

    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [])

  const handleDateRangeChange = (ranges) => {
    const { startDate, endDate } = ranges.selection
    setDateRange([ranges.selection])

    // Send the date range to the parent handler
    onDateRangeChange({ startDate, endDate })

    onFilterChange({ selectedFilter, selectedSort, startDate, endDate })
  }

  const handleFilterChange = (option) => {
    setSelectedFilter(option.value)
    onFilterChange(option.value, selectedSort, dateRange[0])
    setActiveFilter(null)
  }

  const handleSortChange = (option) => {
    setSelectedSort(option.value)
    onFilterChange(selectedFilter, option.value, dateRange[0])
    setActiveFilter(null)
  }

  const handleReset = () => {
    setSelectedFilter('Status')
    setSelectedSort('Newest')
    setDateRange([
      {
        startDate: null,
        endDate: null,
        key: 'selection',
      },
    ])
    onReset()
  }

  return (
    <div className="d-flex flex-row justify-content-between align-items-center">
      <div>
        <strong>
          <p>{postCount} articles</p>
        </strong>
      </div>
      <div className="d-flex gap-4 align-items-center">
        <div className="d-flex align-items-center position-relative">
          <p>
            Filter by: <strong>{selectedFilter} </strong>
          </p>
          <span
            className="cursor-pointer position-relative"
            style={{ bottom: '9px', left: '2px' }}
            onClick={() => setActiveFilter(activeFilter === 'filter' ? null : 'filter')}
          >
            <IoIosArrowDown size={18} />
          </span>
          {activeFilter === 'filter' && (
            <PostDropDown
              menuItems={filterOptions.map((option) => ({
                label: option.label,
                onClick: () => handleFilterChange(option),
                disabled: false,
              }))}
              active={true}
              toggleActive={() => setActiveFilter(null)}
            />
          )}
        </div>

        <div className="d-flex align-items-center position-relative">
          <p>
            <strong>Date</strong>
            <span
              className="cursor-pointer"
              onClick={() => setActiveFilter(activeFilter === 'date' ? null : 'date')}
            >
              <IoIosArrowDown size={18} />
            </span>
          </p>
          {activeFilter === 'date' && (
            <div
              //ref={datePickerRef}
              className="date-picker-dropdown position-absolute bg-white p-3 shadow"
            >
              <DateRange
                editableDateInputs={true}
                onChange={handleDateRangeChange}
                moveRangeOnFirstSelection={false}
                ranges={dateRange}
                months={2}
                direction="horizontal"
                rangeColors={['#3d91ff']}
              />
              <button onClick={() => setActiveFilter(null)} className="btn btn-primary mt-2">
                Apply
              </button>
            </div>
          )}
        </div>

        <div className="d-flex align-items-center position-relative">
          <p>
            Sort by: <strong>{selectedSort}</strong>
          </p>
          <span
            className="cursor-pointer position-relative "
            style={{ bottom: '9px', left: '2px' }}
            onClick={() => setActiveFilter(activeFilter === 'sort' ? null : 'sort')}
          >
            <IoIosArrowDown size={18} />
          </span>
          {activeFilter === 'sort' && (
            <PostDropDown
              menuItems={sortOptions.map((option) => ({
                label: option.label,
                onClick: () => handleSortChange(option),
                disabled: false,
              }))}
              active={true}
              toggleActive={() => setActiveFilter(null)}
            />
          )}
        </div>

        <p className="cursor-pointer" onClick={handleReset}>
          <span className="pr-2 position-relative" style={{ right: '4px' }}>
            <GrPowerReset size={16} />
          </span>
          Reset
        </p>
      </div>
    </div>
  )
}

export default PostFilter
