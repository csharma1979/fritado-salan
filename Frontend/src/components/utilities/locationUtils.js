import axios from 'axios'

export const fetchLocationData = async () => {
  try {
    const res = await axios.get('https://ipinfo.io/json?token=315d773fa7d889')
    const { city, country, region, ip } = res.data

    return {
      city,
      countryCode: country,
      region,
      ip,
    }
  } catch (error) {
    console.error('Error fetching location data:', error)
    return {
      city: '',
      countryCode: '',
      region: '',
      ip: '',
    }
  }
}
