// Sustituye estos datos por la información definitiva del cliente.
window.MAREA_CONFIG = {
  brand: 'Alejandro Bonifaz',
  studioBrand: 'RecapHouse',
  location: 'Ibarra, Ecuador',
  heroRole: 'Realizador audiovisual',
  heroDescription: 'Dirección, producción y edición.',
  heroImage: { path: 'assets/alejandro.webp', alt: 'Alejandro Bonifaz sostiene una cámara de cine' },
  studioVideo: { path: 'assets/studio-motion.mp4', poster: 'assets/rodaje.webp', label: 'Fragmento audiovisual de RecapHouse' },
  studioDescription: 'Soy realizador, editor y productor audiovisual de Ibarra, Ecuador. Trabajo en conciertos, publicidad y eventos, desde la dirección hasta la edición.',
  footerNote: 'Alejandro Bonifaz · RecapHouse',
  caseNote: 'Proyecto conceptual',

  booking: { contactEmail: 'contacto@alejandrobonifaz.com', apiBase: 'https://marea-estudio-portfolio.efracm93.chatgpt.site' },

  // Logos publicados en «Clientes y colaboraciones» de alejandrobonifaz.com.
  brands: [
    { name: 'Output', logo: 'assets/brands/output.webp', monochrome: true },
    { name: 'Nike', logo: 'assets/brands/nike.webp', monochrome: true },
    { name: 'Sebastián Yatra', logo: 'assets/brands/sebastian-yatra.webp', monochrome: true },
    { name: 'Manuel Turizo', logo: 'assets/brands/manuel-turizo.webp', monochrome: true },
    { name: 'Fonseca', logo: 'assets/brands/fonseca.webp', monochrome: true },
    { name: 'Ferxxo', logo: 'assets/brands/ferxxo.webp', monochrome: true },
  ],

  projects: [
    {
      title: 'Sal de Fondo', category: 'identidad', label: 'Identidad visual',
      image: 'assets/sal.webp', tone: '#293b44',
      alt: 'Empaque marfil con un símbolo azul sobre rocas volcánicas junto al mar',
      description: 'Una identidad de origen costero que lleva la textura del paisaje a un producto cotidiano.',
      idea: 'El encuentro entre la roca volcánica y la espuma del mar da forma a un sistema visual austero. El azul atraviesa el empaque como un sello de procedencia.',
      deliverables: ['Dirección visual', 'Sistema gráfico', 'Concepto de empaque'],
    },
    {
      title: 'Umbral', category: 'campana', label: 'Campaña',
      image: 'assets/umbral.webp', tone: '#652720',
      alt: 'Bailarina en movimiento rodeada por un velo rojo sobre un fondo oscuro',
      description: 'Una campaña visual construida alrededor del instante en que el cuerpo cambia de dirección.',
      idea: 'Una tela translúcida prolonga el movimiento de la bailarina. La luz roja une la silueta, el gesto y el espacio en una imagen pensada para formatos impresos y digitales.',
      deliverables: ['Concepto de campaña', 'Dirección de fotografía', 'Piezas digitales'],
    },
    {
      title: 'Bruma', category: 'arte', label: 'Dirección de arte',
      image: 'assets/bruma.webp', tone: '#454838',
      alt: 'Pabellón de hormigón en una ladera costera cubierta de neblina',
      description: 'Un universo visual para un espacio que se descubre caminando, entre niebla, piedra y horizonte.',
      idea: 'La escala humana aparece apenas en cuadro. El encuadre y el clima revelan la arquitectura a través de su relación con el territorio.',
      deliverables: ['Investigación visual', 'Dirección de arte', 'Serie fotográfica conceptual'],
    },
  ],

  services: {
    identidad: {
      label: 'Conciertos y eventos', title: 'La energía de estar ahí.',
      description: 'Cobertura audiovisual de conciertos y eventos, pensada para contar cómo se vivió desde el escenario y el público.',
      deliverables: ['Planificación de cobertura', 'Grabación en evento', 'Montaje del recap'],
      meeting: 'proyecto', action: 'Hablemos de tu evento',
    },
    campana: {
      label: 'Publicidad', title: 'Una historia para la marca.',
      description: 'Piezas audiovisuales que llevan el concepto de una campaña a imagen, ritmo y sonido.',
      deliverables: ['Concepto y narrativa visual', 'Dirección y producción', 'Edición y adaptaciones'],
      meeting: 'proyecto', action: 'Hablemos de tu campaña',
    },
    auditoria: {
      label: 'Producción y edición', title: 'Del rodaje al montaje.',
      description: 'Definimos qué necesita la pieza y trabajamos el material hasta que la historia encuentre su ritmo.',
      deliverables: ['Revisión del material', 'Producción audiovisual', 'Montaje y acabados'],
      meeting: 'auditoria', action: 'Agendar una revisión',
    },
  },
};
