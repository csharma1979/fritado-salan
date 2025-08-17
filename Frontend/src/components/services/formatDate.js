export const formatDate = (dateString) => {
  if (!dateString || isNaN(new Date(dateString).getTime())) {
    return <>-----</>
  }
  const date = new Date(dateString)
  const options = { year: 'numeric', month: 'short', day: 'numeric' }
  const formattedDate = date.toLocaleDateString('en-US', options)
  // Split the date into parts and manually join with the separator
  const [month, day, year] = formattedDate.replace(',', '').split(' ')

  return (
    <>
      {month} <span className="horizontal-line-color">|</span> {day}{' '}
      <span className="horizontal-line-color">|</span> {year}
    </>
  )
}
