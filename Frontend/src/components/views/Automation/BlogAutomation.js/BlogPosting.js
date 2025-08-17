import React, { useState } from 'react'
import { IoAdd } from 'react-icons/io5'
import GenericPost from '../GenericPostComponents/GenericPost'
import PostFilter from '../GenericPostComponents/PostFilter'
import { formatDate } from '../../../services/formatDate'
import { GoDotFill } from 'react-icons/go'
import { truncateTopic, isValidDate } from '../../ContentMarketing/UpcomingBlogs/BlogUtils'
import { useUpcomingBlogData } from '../../ContentMarketing/BlogCustomHook/useUpcomingBlogData'
import { usePublishBlog } from '../../ContentMarketing/BlogCustomHook/usePublishBlog'
import { useBlogTopicGenerate } from '../../ContentMarketing/BlogCustomHook/useBlogTopicGenerate'
import { useGenerateBlog } from '../../ContentMarketing/BlogCustomHook/useGenerateBlog'
import { IconWithTooltip } from '../GenericPostComponents/GenericPost'
import { MdOutlineSettingsApplications, MdOutlineFileDownload } from 'react-icons/md'
import PostModal from './PostModal'
import AddNewBlogTopicModal from '../../ContentMarketing/AddNewBlogTopicModal'
import PostDropDown from '../GenericPostComponents/PostDropDown'
import usePostFilter from '../../ContentMarketing/BlogCustomHook/usePostFilter'
import Pagination from '../../common/Pagination'
import BlogEmptyState from '../GenericPostComponents/BlogEmptyState'
import AlertPostModal from '../GenericPostComponents/AlertPostModal'
import ForcePostModal from './ForcePostModal'
import { toast } from 'react-hot-toast'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/dist/style.css'

const BlogPosting = () => {
  const [flip, setFlip] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showDropdown, setShowDropdown] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedBlog, setSelectedBlog] = useState(null)
  const [startDate, setStartDate] = useState(new Date())
  const [currentPage, setCurrentPage] = useState(1)
  const [resultsPerPage, setResultsPerPage] = useState(10)
  const [endDate, setEndDate] = useState(new Date())
  const [forcePostModal, setForcePostModal] = useState(false)
  const [selectedBlogForForcePost, setSelectedBlogForForcePost] = useState(null)
  const [openDatePickerIndex, setOpenDatePickerIndex] = useState(null)

  //Hooks
  const { handleEyeButtonClick, loadingViewPost } = useGenerateBlog()
  const { handlePublish, loadingForcePosting, isAlertForcePost, setIsAlertForcePost } =
    usePublishBlog()
  const { topics, setTopics } = useBlogTopicGenerate()

  const {
    filterBlogs,
    setActiveTab,
    activeTab,
    updateFilters,
    filters,
    resetFilters,
    getPostCount,
  } = usePostFilter(topics)
  const {
    statusMap,
    setStatusMap,
    handleDeleteButtonClick,
    blogCounts,
    handleDownloadExcel,
    handleDateChange,
    handleUpdateStatus,
  } = useUpcomingBlogData()

  const handleFilterChange = (selectedFilter, selectedSort, dateRange) => {
    updateFilters({
      status: selectedFilter || filters.status,
      sort: selectedSort || filters.sort,
      dateRange: dateRange || filters.dateRange,
    })
  }

  const handleDateRangeChange = ({ startDate, endDate }) => {
    updateFilters({ dateRange: { startDate, endDate } })
  }

  const confirmForcePosting = (blogId, topic ,statusDetails) => {
    if (statusDetails?.status !== 'approved') {
      toast.error('Please approve the blog first before force posting.')
      return
    }
    const confirm = window.confirm('Are you sure you want to force post this blog?')
    if (confirm) {
      handlePublish(blogId, topic)
    }
  }

  const handleUpdateBlog = (blogId, updatedBlog) => {
    setTopics((prevTopics) =>
      prevTopics.map((topic) =>
        statusMap[topic]?.blogId === blogId ? { ...statusMap[topic], ...updatedBlog } : topic,
      ),
    )
  }

  const handleToggleFlip = () => {
    setFlip(!flip)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedBlog(null)
  }
  const handleViewPost = async (topic) => {
    try {
      const blogData = await handleEyeButtonClick(topic)

      if (blogData) {
        setSelectedBlog({ ...blogData, topic })
        setIsModalOpen(true)
      }
    } catch (error) {
      console.error('Error in viewing post:', error)
    }
  }
  const handleModalOpen = () => {
    setShowModal(true)
  }
  const closeModal = () => {
    setShowModal(false)
  }

  const confirmDelete = (topic) => {
    const confirm = window.confirm('Are you sure you want to delete this blog?')
    if (confirm) {
      handleDeleteButtonClick(topic)
      setTopics((prevTopics) => prevTopics.filter((tpc) => tpc !== topic))
    }
  }

  const menuItems = (topic, blogId, statusDetails) => [
    {
      label: loadingViewPost ? <div className="custom-loader"></div> : 'View article',
      onClick: () => handleViewPost(topic),
      disabled: false,
    },
    {
      label: loadingForcePosting ? <div className="custom-loader"></div> : 'Force article post',
      onClick: () => confirmForcePosting(blogId, topic ,statusDetails),

      disabled:
        statusDetails?.blogPostingStatus === 'Published' || statusDetails?.status === 'Not Found',
    },
    {
      label: 'Delete article',
      onClick: () => confirmDelete(topic),
      disabled:
        statusDetails?.blogPostingStatus === 'Published' || statusDetails?.status === 'approved',
    },
  ]

  const totalBlogs = filterBlogs()?.length
  const paginatedBlogs = filterBlogs().slice(
    (currentPage - 1) * resultsPerPage,
    currentPage * resultsPerPage,
  )
  console.log(totalBlogs , "ttb")

  return (
    <div className="container-fluid">
      <div className="generic-post-box ">
        <GenericPost
          platformName="Articles"
          platformIcon={MdOutlineSettingsApplications}
          toggleClick={handleToggleFlip}
          approveCount={blogCounts?.ApprovedBlogs}
          pendingCount={blogCounts?.PendingBlogs}
          publishCount={blogCounts?.PublishedBlogs}
          setActiveTab={setActiveTab}
          extraContent={
            flip && (
              <div className="d-flex flex-row gap-2">
                <button onClick={handleModalOpen} className="btn-db my-0 ">
                  Add topic
                  <span>
                    <IoAdd size={26} />
                  </span>
                </button>

                <IconWithTooltip
                  icon={<MdOutlineFileDownload size={24} />}
                  tooltipText="Download blog topics"
                  onClick={handleDownloadExcel}
                />
              </div>
            )
          }
        />
        {flip && (
          <PostFilter
            postCount={getPostCount()}
            onReset={resetFilters}
            onFilterChange={(selectedFilter, selectedSort) =>
              handleFilterChange(selectedFilter, selectedSort)
            }
            onDateRangeChange={handleDateRangeChange}
            startDate={filters.dateRange.startDate}
            endDate={filters.dateRange.endDate}
          />
        )}
      </div>
      {forcePostModal && (
        <div className="modal-overlay">
          <ForcePostModal
            isOpen={forcePostModal}
            onClose={() => setForcePostModal(false)}
            blogId={selectedBlogForForcePost?.blogId}
            topic={selectedBlogForForcePost?.topic}
          />
        </div>
      )}
      {isAlertForcePost && (
        <div className="modal-overlay">
          <AlertPostModal
            isOpen={isAlertForcePost}
            onClose={() => setIsAlertForcePost(false)}
            link={'https://platform.fritado.com/connect'}
            title="Website Not Connected"
            description={`It looks like your website isn't connected yet. To force post this blog, you'll need to connect your website first. Please connect now to proceed`}
          />
        </div>
      )}
      {flip && (
        <div className="show-topics">
          {paginatedBlogs.length > 0 ? (
            paginatedBlogs.map((topic, index) => {
              const statusDetails = statusMap[topic]

              const statusColor =
                statusDetails?.status === 'approved' &&
                statusDetails?.blogPostingStatus === 'Pending'
                  ? 'orange'
                  : statusDetails?.blogPostingStatus === 'Published'
                    ? 'green'
                    : statusDetails?.status === 'pending'
                      ? 'red'
                      : 'red'

              const PublishDate = statusDetails?.publishDate
              const approvedDate = statusDetails?.approvedDate
              const blogId = statusDetails?.blogId
              const PostingDate = statusDetails?.PostingDate
              return (
                <div
                  key={index}
                  className={`topics-box  ${index % 2 === 0 ? 'bg-color' : 'bg-white'}`}
                >
                  <div className="topic" onClick={() => handleViewPost(topic)}>
                    <p>Article</p>
                    <strong>{truncateTopic(topic, 40)}</strong>
                  </div>

                  <div className="publish-on">
                    <p> Scheduled </p>

                    <strong
                      onClick={() => setOpenDatePickerIndex(index)}
                      style={{ cursor: 'pointer', display: 'inline-block', minWidth: '100px' }}
                    >
                      {isValidDate(new Date(PublishDate))
                        ? formatDate(new Date(PublishDate), 'yyyy-MM-dd')
                        : '-----'}
                    </strong>

                    {openDatePickerIndex === index && (
                      <div
                        style={{ position: 'absolute', zIndex: 10 }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DayPicker
                          mode="single"
                          selected={new Date(PublishDate)}
                          onSelect={(date) => {
                            handleDateChange(date, blogId)
                            setOpenDatePickerIndex(null)
                          }}
                          showOutsideDays
                          className="calendar bg-white shadow-md p-2 rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                  <div className="approved-on">
                    <p> Approved </p>
                    <strong>{formatDate(approvedDate)} </strong>
                  </div>
                  <div className="published">
                    <p> Published </p>
                    <strong>{formatDate(PostingDate)} </strong>
                  </div>
                  <div className="d-flex flex-column">
                    <p> Status</p>
                    <GoDotFill size={22} color={statusColor} />
                  </div>

                  <PostDropDown
                    menuItems={menuItems(topic, blogId, statusDetails)}
                    showDropdown={showDropdown}
                    toggleDropdown={setShowDropdown}
                    index={index}
                    showIcon={true}
                  />
                </div>
              )
            })
          ) : (
            <BlogEmptyState filterType={activeTab} filters={filters} resetFilters={resetFilters} />
          )}
          {/* pagination logic  */}
          <Pagination
            totalResults={totalBlogs}
            initialResultsPerPage={resultsPerPage}
            currentPage={currentPage}
            onPageChange={(page) => setCurrentPage(page)}
            onResultsPerPageChange={(newResultsPerPage) => {
              setResultsPerPage(newResultsPerPage)
              setCurrentPage(1)
            }}
          />
        </div>
      )}
      {showModal && (
        <div className="modal-overlay">
          <div className="">
            <AddNewBlogTopicModal closeModal={closeModal} setTopics={setTopics} topics={topics} />
          </div>
        </div>
      )}
      {selectedBlog && (
        <div className="modal-overlay">
          <div className="">
            <PostModal
              isOpen={isModalOpen}
              onClose={handleCloseModal}
              blog={selectedBlog}
              topic={selectedBlog.topic}
              onUpdate={handleUpdateBlog}
              onUpdateStatus={handleUpdateStatus}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default BlogPosting
