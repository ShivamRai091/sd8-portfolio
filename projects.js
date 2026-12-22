/* Single source of truth for portfolio project data and desktop world positions.
   To publish a reserved world, fill in its actual name, subtitle, description,
   technologies and liveUrl. Coordinates are percentages of the scene image. */
window.SD8_CONFIG = {
  githubUrl: 'https://github.com/ShivamRai091',
  worlds: [
    { id: 1, key: 'blood-donor-finder', theme: 'Medical technology', name: 'Blood Donor Finder', subtitle: 'Blood donation platform', description: 'A platform connecting blood donors with people in need.', technologies: ['PHP','PostgreSQL','HTML','CSS','Docker'], liveUrl: 'https://blood-donor-finder-fc4n.onrender.com/', x: 33.6, y: 27.0, color: 'blue' },
    { id: 2, key: 'smiley-samvad', theme: 'Artificial intelligence', name: 'Smiley Samvad 8.8 V2', subtitle: 'AI chatbot (Hindi + English)', description: 'A conversational AI chatbot designed for Hindi and English interaction.', technologies: ['Python','JavaScript','HTML','CSS'], liveUrl: 'https://smiley-samvad-h1jhbj.freebuff.site/', x: 29.2, y: 41.9, color: 'blue' },
    { id: 3, key: 'rai-real-estate', theme: 'Property technology', name: 'Rai Real Estate MVP', subtitle: 'Property & listing platform', description: 'A property listing web application built with Cloudflare Workers and D1.', technologies: ['JavaScript','Cloudflare Workers','D1','HTML','CSS'], liveUrl: 'https://rai-real-estate-v2.raish-real-estate.workers.dev/', x: 30.2, y: 57.9, color: 'blue' },
    { id: 4, key: 'cybersecurity', theme: 'Cybersecurity World', name: '', subtitle: '', description: '', technologies: [], liveUrl: '', x: 29.3, y: 73.0, color: 'purple' },
    { id: 5, key: 'data-science', theme: 'Data Science World', name: '', subtitle: '', description: '', technologies: [], liveUrl: '', x: 76.0, y: 26.0, color: 'purple' },
    { id: 6, key: 'robotics', theme: 'Robotics & IoT', name: '', subtitle: '', description: '', technologies: [], liveUrl: '', x: 78.4, y: 41.5, color: 'blue' },
    { id: 7, key: 'cloud', theme: 'Cloud & DevOps', name: '', subtitle: '', description: '', technologies: [], liveUrl: '', x: 79.2, y: 57.3, color: 'blue' },
    { id: 8, key: 'quantum', theme: 'Quantum Computing', name: '', subtitle: '', description: '', technologies: [], liveUrl: '', x: 79.8, y: 73.2, color: 'purple' }
  ]
};
