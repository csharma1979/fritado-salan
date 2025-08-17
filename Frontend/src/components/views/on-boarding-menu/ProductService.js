import React, { useState, useEffect } from 'react'
import AddModal from './AddModal'
import OnBoardingMenu from './OnBoardingMenu'
import { MdAdd } from 'react-icons/md'
import { CiEdit } from 'react-icons/ci'
import { MdDeleteForever } from 'react-icons/md'
import {
  updateSingleProductService,
  deleteProductService,
  getProductService,
  addNewService,
} from '../../services/onBoarding/businessProfileApi'
const ProductService = () => {
  const [productAndServices, setproductAndServices] = useState([])
  const [editableIndex, setEditableIndex] = useState(null)
  const [newServiceValue, setNewServiceValue] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [modalMode, setModalMode] = useState('service')

  const closeModal = () => {
    setShowModal(false)
  }
  const handleModalOpen = (mode) => {
    setModalMode(mode)
    setShowModal(true)
  }

  const editPDS = async (index, newService) => {
    await updateSingleProductService(productAndServices[index], newService)
    const updatedService = [...productAndServices]
    updatedService[index] = newService
    setproductAndServices(updatedService)
    setEditableIndex(null)
  }

  const handleClick = async (index) => {
    setEditableIndex(index)
    setNewServiceValue(productAndServices[index])
  }

  const handleBlur = (index) => {
    if (editableIndex === index) {
      editPDS(index, newServiceValue)
    }
  }

  const getService = async () => {
    const service = await getProductService()
    setproductAndServices(service)
  }
  const deletePD = async (serviceToDelete) => {
    await deleteProductService(serviceToDelete)
    const updatedProductAndService = productAndServices.filter(
      (service) => service !== serviceToDelete,
    )
    setproductAndServices(updatedProductAndService)
  }

  const handleAddService = async (serviceName) => {
    try {
      await addNewService(serviceName)
      setShowModal(false)
      getService()
    } catch (error) {
      console.error('Error adding service:', error)
    }
  }
  useEffect(() => {
    getService()
  }, [])
  return (
    <div className="container-fluid">
      <OnBoardingMenu />
      <div className="container flex flex-row mx-2 mt-3 py-2 bg-white">
        <div className="page-height py-3 col-12 grid-margin stretch-card">
          <div className="card">
            <div className="card-bodyy">
              <h4 className="">Products & Services</h4>
              <p className="card-description ">
                Fritado can autonomously generate content focused on your business's location,
                enhancing the ability to reach more pertinent prospective customers.
              </p>

              <div style={{ textAlign: 'right' }} className="">
                <button onClick={() => handleModalOpen('service')} className="btn-db ">
                  Add{' '}
                  <span>
                    <MdAdd size={26} />
                  </span>
                </button>
              </div>

              <ul style={{ listStyle: 'none' }} className="py-2">
                {Array.isArray(productAndServices) &&
                  productAndServices.map((service, index) => (
                    <div
                      key={index}
                      className={`d-flex flex-row justify-content-between align-items-center${
                        index % 2 === 0 ? 'border-bottom border-top' : ''
                      }`}
                      style={{
                        backgroundColor: index % 2 === 0 ? '#f0f1f6' : '#ffffff',
                        cursor:"pointer"
                      }}
                    >
                      {editableIndex === index ? (
                        <li key={index} className="px-2 py-2">
                          <input
                            type="text"
                            value={newServiceValue}
                            onChange={(e) => setNewServiceValue(e.target.value)}
                            onBlur={() => handleBlur(index)}
                            autoFocus
                          />
                        </li>
                      ) : (
                        <li key={index} className="px-2 py-2" onClick={() => handleClick(index)}>
                          {service.trim()}
                        </li>
                      )}

                      <div className="dd-flex align-items-center flex-shrink-0 px-3">
                        <span className="ps-2">
                          <MdDeleteForever
                            size={22}
                            onClick={() => deletePD(service)}
                            style={{ cursor: 'pointer' }}
                          />
                        </span>
                      </div>
                    </div>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      {showModal && (
        <div className="modal-overlay">
          <div className="">
            <AddModal
              closeModal={closeModal}
              handleAddService={handleAddService}
              mode={modalMode}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductService
