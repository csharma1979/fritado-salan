import React , {useState} from 'react'
import PageTitle from '../../common/PageTitle'
import { IoIosArrowDown } from 'react-icons/io'
import { FaLinkedin } from 'react-icons/fa6'

const FacebookPosting = () => {
    const [flip, setFlip] = useState(false)
    
  const handleToggleFlip = () => {
    setFlip(!flip)
  }
    return (
        <div className="container-fluid">
          <div className=" border rounded p-3 bg-white">
            <div className=" d-flex justify-content-between" onClick={handleToggleFlip}>
              <div className=" d-flex flex-row ">
                <PageTitle Icon={FaLinkedin} />
                <h3>Facebook</h3>
              </div>
              <IoIosArrowDown size={28} />{' '}
            </div>
            <div className="d-flex flex-row gap-4 align-items-center">
              <div className="p-2 border rounded">All</div>
              <div className="p-2 border rounded">Approved (2)</div>
              <div className=" p-2 border rounded">Pending (2)</div>
              <div className="p-2 border rounded">Published (5)</div>
            </div>
          </div>
          {/* flip below div */}
    
          {/* {flip && (
            <div className="d-flex flex-column align-items-center ">
               
              {blogData.length > 0 ? (
                blogData.map((blog, index) => {
                  const statusColor = blog.status === 'approved' ? 'green' : 'red'
                  return (
                    <div
                      key={blog._id}
                      className={`border p-3 d-flex flex-row w-100 justify-content-around ${index % 2 === 0 ? 'bg-color' : 'bg-white'}`}
                    >
                      <div>
                        Topic
                        <strong>
                          <p className="mb-0">{truncateTopic(blog.topic, 50)}</p>
                        </strong>
                      </div>
                      <div>
                        Published on
                        <strong>
                          {' '}
                          <p className="mb-0">{formatDate(blog.PublishDate)}</p>
                        </strong>
                      </div>
                      <div>
                        Approved on
                        <strong>
                          <p className="mb-0">{formatDate(blog.approvedDate)}</p>
                        </strong>
                      </div>
                      <div>
                        Status
                        <StatusIcons statusColor={statusColor} />
                      </div>
                      <div className="position-relative">
                        <span onClick={(e) => handleDropdownToggle(index, e)}>
                          <HiDotsVertical />{' '}
                        </span>
    
                        {showDropdown === index && (
                          <div className="dropdown-menu-box bg-white border d-flex flex-column ">
                            <span className="dropdown-item-box border-bottom p-2 ">View post</span>
                            <span className="dropdown-item-box border-bottom p-2 ">Force posting</span>
                            <span className=" dropdown-item-box p-2 ">Delete</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })
              ) : (
                <p>No blog data available.</p>
              )}
              </div>
         
          )} */}
        </div>
      )
}

export default FacebookPosting
