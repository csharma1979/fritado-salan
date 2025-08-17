import React, { useEffect, useState } from 'react'
import UploadContact from './UploadContact'
import { useNavigate } from 'react-router-dom'
import CreateList from './CreateList'

import PostDropDown from '../../Automation/GenericPostComponents/PostDropDown'
import { getFoldersAndContact } from '../../../services/LeadService/ContactService'

const ListsUI = () => {
  const [showDropdown, setShowDropdown] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [lists, setLists] = useState([])
  const [folderName, setFolderName] = useState('')
  const navigate = useNavigate()
  const handleOpen = () => setShowModal(true)
  const handleClose = () => setShowModal(false)

  const handleUploadModalOpen = (name) => {
    setFolderName(name)
    setShowUploadModal(true)
  }

  const handleUploadModalClose = () => setShowUploadModal(false)

  const handleClickList = (folder) => {
    navigate(`/contact/list/${encodeURIComponent(folder.folder)}`, {
      state: { folderData: folder },
    })
  }

  const fetchData = async () => {
    try {
      const response = await getFoldersAndContact()
      const folders = response.folders || []

      const transformed = folders.map((item, index) => ({
        name: item.folderName,
        id: index + 1,
        folder: item.folderName || 'No folder',
        contacts: item.contacts || [],
        contactsCount: item.contacts?.length || 0,
        date: new Date().toLocaleString(),
      }))

      setLists(transformed)
    } catch (error) {
      console.error('Error fetching folder/contact data:', error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const getMenuItems = (list) => [
    {
      label: 'Import contacts',
      onClick: () => handleUploadModalOpen(list?.folder),
    },
    {
      label: 'Rename',
      onClick: () => console.log(`Rename ${list.name}`),
    },
    {
      label: 'Delete list',
      onClick: () => console.log(`Delete ${list.name}`),
    },
  ]

  return (
    <div className="container">
      <div className="page-height bg-white border p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>Lists</h2>
          <div className="d-flex flex-row gap-3 ">
            <button className="btn-db my-0 " onClick={handleOpen}>
              + Create a list
            </button>
          </div>
        </div>

        <p>
          Manage all your lists in one place. Create, edit, and organize custom lists into folders
          for streamlined access and targeted engagement.
          <br />
        </p>

        <div className="d-flex justify-content-between align-items-center mt-4 mb-3">
          <div>
            <input
              type="text"
              className="form-control"
              placeholder="Search a list name or ID"
              style={{ width: '250px' }}
            />
          </div>
        </div>

        <table className="table table-hover border rounded">
          <thead>
            <tr className="bg-light text-left">
              <th>Lists</th>
              <th>ID</th>

              <th>Contacts</th>
              <th>Creation date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lists.map((list, idx) => (
              <tr key={idx} classNmae="text-left">
                <td onClick={() => handleClickList(list)}>{list?.folder}</td>
                <td>#{list?.id}</td>

                <td className={list.contacts === 0 ? 'text-primary' : ''}>{list?.contactsCount}</td>
                <td>{list?.date}</td>
                <td>
                  <PostDropDown
                    menuItems={getMenuItems(list)}
                    showDropdown={showDropdown}
                    toggleDropdown={setShowDropdown}
                    index={idx}
                    showIcon={true}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <UploadContact
          show={showUploadModal}
          handleClose={handleUploadModalClose}
          folderName={folderName}
        />
        <CreateList show={showModal} handleClose={handleClose} />
      </div>
    </div>
  )
}

export default ListsUI
