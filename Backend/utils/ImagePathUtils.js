exports.extractImagePath = (path) => {
  if (typeof path === "string") {
    const regex = /BlogImage\\(\d+)\\([^\\]+)$/;
    const match = path.match(regex);

    if (match && match.length === 3) {
      const folderId = match[1]; 
      const imageName = match[2]; 

      // Construct and return the correct URL
      return `${process.env.SERVER_URL}/linkedin-blog-images/${folderId}/${imageName}`;
    }
  }
  return "";
};

exports.extractBlogImagePath = (path) => {
  if (typeof path === "string") {
    const regex = /^(\d+)\/([^\/]+)$/;
    const match = path.match(regex);

    if (match && match.length === 3) {
      const folderId = match[1];
      const imageName = match[2];

      // Construct and return the correct URL
      return `${process.env.SERVER_URL}/blog-images/${folderId}/${imageName}`;
    }
  }
  return null;
};

// function to generate user profile picture with their  name's initials
exports.generateInitialsAvatar = (firstname, lastname) =>{
  const initials = `${firstname?.[0] || ""}${lastname?.[0] || ""}`.toUpperCase();
  const bgColor = "#"+Math.floor(Math.random()*16777215).toString(16); // random hex color

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">
      <rect width="100%" height="100%" fill="${bgColor}"/>
      <text x="50%" y="50%" font-size="48" text-anchor="middle" fill="#fff" dominant-baseline="middle" font-family="Arial">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}



