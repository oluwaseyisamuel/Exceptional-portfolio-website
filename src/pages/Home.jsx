import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import Hero from '../components/Hero.jsx';
import About from '../components/About.jsx';
import Work from '../components/Work.jsx';
import Services from '../components/Services.jsx';
import Process from '../components/Process.jsx';
import Contact from '../components/Contact.jsx';
import Footer from '../components/Footer.jsx';
import WhatsAppButton from '../components/WhatsAppButton.jsx';
import { getPublic } from '../lib/api.js';

// Fallback content (mirrors the seeded defaults) so the site still renders
// if the API is temporarily unreachable. Live data replaces it on load.
const FALLBACK = {
  slides: [
    {
      id: 1, kicker: 'EXCEPTIONAL AI VIDEOS', headline: 'I TURN IDEAS INTO VISUAL EXPERIENCES.',
      description: "I'm the creative mind behind EXCEPTIONAL AI VIDEOS, passionate about visual storytelling, video production and bringing imaginative concepts to life.",
      image_url: '/images/portrait-1.jpg', layout: 'split',
      cta1_label: 'DISCOVER MY WORK', cta1_link: '#work', cta2_label: "LET'S CONNECT", cta2_link: '#contact',
    },
    {
      id: 2, kicker: 'THE ART OF STORYTELLING', headline: 'EVERY GREAT VISUAL BEGINS WITH AN IDEA.',
      description: 'From an initial concept to the final frame, I enjoy creating visuals that tell stories, communicate emotions and leave lasting impressions.',
      image_url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=1920&auto=format&fit=crop', layout: 'full',
      cta1_label: 'EXPLORE MY PROJECTS', cta1_link: '#work', cta2_label: 'WORK WITH ME', cta2_link: '#contact',
    },
    {
      id: 3, kicker: 'CREATIVITY IN MOTION', headline: 'IMAGINATION DESERVES TO BE SEEN.',
      description: 'I create engaging videos, compelling brand content and visual experiences that help ideas find their expression.',
      image_url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1920&auto=format&fit=crop', layout: 'full',
      cta1_label: 'VIEW MY PORTFOLIO', cta1_link: '#work', cta2_label: 'START A PROJECT', cta2_link: '#contact',
    },
  ],
  projects: [],
  services: [
    { id: 1, title: 'VIDEO PRODUCTION', description: 'Transforming concepts and creative ideas into engaging video productions.' },
    { id: 2, title: 'PROFESSIONAL VIDEO EDITING', description: 'Editing, transitions, colour grading, sound design and post-production.' },
    { id: 3, title: 'COMMERCIAL ADVERTISEMENTS', description: 'Creating compelling promotional videos for businesses, brands and products.' },
    { id: 4, title: 'BRAND VIDEOS', description: 'Helping businesses communicate their identity and values through visual content.' },
    { id: 5, title: 'SOCIAL MEDIA CONTENT', description: 'Creating engaging content for TikTok, Instagram, Facebook and YouTube.' },
    { id: 6, title: 'VISUAL STORYTELLING', description: 'Transforming ideas and narratives into compelling visual experiences.' },
    { id: 7, title: 'PRODUCT VIDEOS', description: 'Presenting products through attractive and engaging promotional visuals.' },
    { id: 8, title: 'CREATIVE DIRECTION', description: 'Developing concepts, visual approaches and production strategies.' },
  ],
  settings: {
    whatsapp_number: '08110463719',
    whatsapp_link: 'https://wa.me/2348110463719',
    tiktok_username: '@exceptional.ai.vi',
    tiktok_url: 'https://www.tiktok.com/@exceptional.ai.vi',
    about_text:
      'Creativity has always been a way for me to express ideas, explore possibilities and tell stories. Through EXCEPTIONAL AI VIDEOS, I bring together visual storytelling, video production and creative editing to transform concepts into engaging visual experiences.\n\nI enjoy exploring different creative approaches, experimenting with visual ideas and producing content that connects with people.',
  },
};

export default function Home() {
  const [data, setData] = useState(FALLBACK);

  useEffect(() => {
    let cancelled = false;
    getPublic()
      .then((d) => { if (!cancelled) setData(d); })
      .catch(() => { /* keep fallback content */ });
    return () => { cancelled = true; };
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero slides={data.slides} />
        <About settings={data.settings} />
        <Work projects={data.projects} settings={data.settings} />
        <Services services={data.services} />
        <Process />
        <Contact settings={data.settings} />
      </main>
      <Footer settings={data.settings} />
      <WhatsAppButton settings={data.settings} />
    </>
  );
}
