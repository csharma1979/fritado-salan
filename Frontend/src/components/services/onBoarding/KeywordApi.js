import axios from 'axios'
import { BUSINESS_PROFILE_ROUTES, PORTAL_API_ROUTES } from '../APIURL/Apis'
import { toast } from 'react-hot-toast'

export const getKeyWords = async (e) => {
  const getKeywordsUrl = `${BUSINESS_PROFILE_ROUTES.GET_KEYWORD}`
  try {
    const token = localStorage.getItem('token');
  
    if (!token) {
      throw new Error('Token not found')
    }
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }

    const response = await axios.get(getKeywordsUrl, config)
    const data = response.data.data.keywords
     console.log('response keyword', data)
    return data
  } catch (Error) {
    console.error('Error while fetching KeyWords data', Error)
  }
}

export const deleteKeyWord = async (keywordToDelete) => {
  const deleteKeywordUrl = `${BUSINESS_PROFILE_ROUTES.DELETE_SINGLE_KEYWORD}`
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

    const deleteResponse = await axios.delete(deleteKeywordUrl, {
      ...config,
      data: { keywordToDelete },
    })

    if (deleteResponse.data.success) {
      toast.success('Keyword deleted successfully!')
      return true
    } else {
      console.error('Failed to delete keyword:', deleteResponse.data.message)
      return false
    }
  } catch (error) {
    console.error('Error deleting keyword:', error)
  }
}

export const createSingleKeyword = async (newKeyword) => {
  const createKeywordUrl = `${BUSINESS_PROFILE_ROUTES.CREATE_SINGLE_KEYWORD}`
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

    // Sending POST request to create a new keyword
    const createResponse = await axios.post(createKeywordUrl, { newKeyword }, config)

    if (createResponse.data.success) {
      toast.success('Keyword added successfully!')
      return true
    } else {
      console.error('Failed to create keyword:', createResponse.data.message)
      return false
    }
  } catch (error) {
    console.error('Error creating keyword:', error)
    return false
  }
}

export const savingKeyWordContent = async (keyWordsContent) => {
  try {
    const saveKeywordUrl = `${PORTAL_API_ROUTES.SAVE_KEYWORD}`
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Token not found')
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }

    // Clean and parse the table-like content
    const lines = keyWordsContent.split('\n').map((line) => line.trim())
    // console.log('Lines after splitting:', lines)

    const cleanedKeywords = lines
      .filter(
        (line) =>
          line && line.includes('|') && !line.startsWith('| Keyword') && !line.startsWith('|---'),
      )
      .map((line) => {
        const columns = line
          .split('|')
          .map((col) => col.trim())
          .filter(Boolean) // Remove empty columns
        // console.log('Columns extracted:', columns)

        if (columns.length === 3) {
          const keyword = columns[0]
          const searchVolume = parseInt(columns[1].replace(/[^\d]/g, ''), 10) // Remove non-numeric characters
          const competitionLevel = columns[2]

          if (
            keyword &&
            !isNaN(searchVolume) &&
            ['Low', 'Medium', 'High'].includes(competitionLevel)
          ) {
            return { keyword, searchVolume, competitionLevel }
          } else {
            console.warn('Invalid row values:', { keyword, searchVolume, competitionLevel })
          }
        } else {
          console.warn('Invalid row structure:', line)
        }
        return null
      })
      .filter(Boolean) // Remove null entries

    // console.log('Cleaned keywords:', cleanedKeywords)

    if (cleanedKeywords.length === 0) {
      throw new Error('No valid keywords found in the provided content')
    }

    // Send the cleaned data to the backend
    const KeywordsContentResponse = await axios.post(
      saveKeywordUrl,
      { keywords: cleanedKeywords },
      config,
    )

    console.log('Keywords content saved:', KeywordsContentResponse.data)
  } catch (Error) {
    console.error('Error received while saving keyword data:', Error.message)
  }
}
