import type { SubjectId } from '../types';

/**
 * Tutorial videos for every syllabus topic.
 * Each subject maps a topic name to a YouTube watch link.
 * Update a link here to change the video shown on the Learn page.
 */
export const TOPIC_VIDEOS: Partial<Record<SubjectId, Record<string, string>>> = {
  english: {
    "Sentence Interpretation": "https://www.youtube.com/watch?v=a71fmIWcIYE",
    "Comprehension": "https://www.youtube.com/watch?v=6Rqy1rXfE3s",
    "Cloze Test": "https://www.youtube.com/watch?v=1HKy1zEx0Og",
    "Synonyms": "https://www.youtube.com/watch?v=B375jOIanDo",
    "Antonyms": "https://www.youtube.com/watch?v=B375jOIanDo",
    "Grammar & Structure": "https://www.youtube.com/watch?v=6Rqy1rXfE3s",
    "Oral Forms": "https://www.youtube.com/watch?v=WdSZta4HGhU",
  },
  mathematics: {
    "Fractions & Percentages": "https://www.youtube.com/watch?v=xZ7uIxt2xLY",
    "Indices & Logarithms": "https://www.youtube.com/watch?v=F2YkLvfVxis",
    "Number & Numeration": "https://www.youtube.com/watch?v=j-JvS-Se2mw",
    "Equations & Inequalities": "https://www.youtube.com/watch?v=ZCf6oWTZUx4",
    "Sequences & Series": "https://www.youtube.com/watch?v=brXcg5W_1pk",
    "Geometry & Mensuration": "https://www.youtube.com/watch?v=DfJLBdMKTyQ",
    "Algebra": "https://www.youtube.com/watch?v=mzieLlf8kwU",
    "Trigonometry": "https://www.youtube.com/watch?v=grBL75UOApA",
    "Coordinate Geometry": "https://www.youtube.com/watch?v=FmsqjV-t9ZI",
    "Statistics": "https://www.youtube.com/watch?v=N2Cx_t0VDG4",
    "Calculus": "https://www.youtube.com/watch?v=qsgsjtFSsQA",
    "Probability": "https://www.youtube.com/watch?v=n_jFUnnMXIQ",
  },
  physics: {
    "Measurements & Units": "https://www.youtube.com/watch?v=5G_L_1cOKlM",
    "Forces, Equilibrium & Machines": "https://www.youtube.com/watch?v=Q154BsWw2eg",
    "Motion & Vectors": "https://www.youtube.com/watch?v=Cyai2uMRk_8",
    "Work, Energy & Power": "https://www.youtube.com/watch?v=Aqxexw--CEM",
    "Gravitation & Circular Motion": "https://www.youtube.com/watch?v=yu9E9Vp9Wbg",
    "Friction & Elasticity": "https://www.youtube.com/watch?v=UcQIEKfZaxM",
    "Waves & Sound": "https://www.youtube.com/watch?v=CZ1I_LXKi4I",
    "Light & Optics": "https://www.youtube.com/watch?v=fnI1Hk0Qv-A",
    "Electrostatics & Capacitors": "https://www.youtube.com/watch?v=fe1n5Uk-pc8",
    "Current Electricity & Cells": "https://www.youtube.com/watch?v=vFEapVx90N4",
    "Heat & Thermodynamics": "https://www.youtube.com/watch?v=GTLYUk6awj8",
    "Pressure & Fluids": "https://www.youtube.com/watch?v=BcfOySCmLZs",
    "Magnetism & Electromagnetic Induction": "https://www.youtube.com/watch?v=6USceQtJUfw",
    "Modern Physics & Electronics": "https://www.youtube.com/watch?v=QY8gnAnhkQw",
  },
  chemistry: {
    "Separation & Purification": "https://www.youtube.com/watch?v=bZTduqJfYQQ",
    "Stoichiometry & Gas Laws": "https://www.youtube.com/watch?v=H5LQgXPwylM",
    "Atomic Structure & Periodicity": "https://www.youtube.com/watch?v=0bu_gN6k4II",
    "Air, Water & Solubility": "https://www.youtube.com/watch?v=BE0w6VcHGl8",
    "Energy, Rates & Equilibrium": "https://www.youtube.com/watch?v=td3Yr0PyH1M",
    "Redox & Electrolysis": "https://www.youtube.com/watch?v=UEeynFc1NKI",
    "Acids, Bases & Salts": "https://www.youtube.com/watch?v=La-XYjq0vjA",
    "Chemical Bonding & Structure": "https://www.youtube.com/watch?v=I8gUjjQEcqA",
    "Non-metals & Their Compounds": "https://www.youtube.com/watch?v=xoGwtepYAGM",
    "Metals & Their Compounds": "https://www.youtube.com/watch?v=I1pHJcm7f_s",
    "Organic Chemistry": "https://www.youtube.com/watch?v=OZ3MrWZbddo",
    "Chemistry, Industry & Environment": "https://www.youtube.com/watch?v=OZ3MrWZbddo",
    "Nuclear Chemistry": "https://www.youtube.com/watch?v=rPSfJxtisOQ",
  },
  biology: {
    "Variety of Organisms": "https://www.youtube.com/watch?v=421o1_g8X3I",
    "Cell Structure & Organisation": "https://www.youtube.com/watch?v=eK484VRt6Ro",
    "Plant Nutrition & Transport": "https://www.youtube.com/watch?v=j1IJH1sUZlA",
    "Animal Nutrition": "https://www.youtube.com/watch?v=_Wl2VLIVAtw",
    "Excretion, Support & Movement": "https://www.youtube.com/watch?v=6sym5eER-D8",
    "Transport & Respiration": "https://www.youtube.com/watch?v=kjxXrM1w2v8",
    "Reproduction & Growth": "https://www.youtube.com/watch?v=SP01HeC2pSI",
    "Coordination & Control": "https://www.youtube.com/watch?v=ZzSoksKaKkg",
    "Ecology": "https://www.youtube.com/watch?v=fi76CGVnlnk",
    "Soil, Humans & Environment": "https://www.youtube.com/watch?v=UI4XaGEC3qE",
    "Heredity & Variation": "https://www.youtube.com/watch?v=moNxXFAJ448",
    "Evolution & Biotechnology": "https://www.youtube.com/watch?v=torNU9bl_Rs",
  },
  economics: {
    "Basic Concepts": "https://www.youtube.com/watch?v=7qraWr2qCa4",
    "Production & Cost": "https://www.youtube.com/watch?v=7qraWr2qCa4",
    "Demand & Supply": "https://www.youtube.com/watch?v=7qraWr2qCa4",
    "Money & Banking": "https://www.youtube.com/watch?v=3az9XyvpE4s",
    "Market Structures": "https://www.youtube.com/watch?v=Qrr-IGR1kvE",
    "National Income": "https://www.youtube.com/watch?v=gcnX40dkMFY",
    "Public Finance": "https://www.youtube.com/watch?v=bR4ca52p3EI",
    "International Trade": "https://www.youtube.com/watch?v=jd6FSwP5OS4",
  },
  government: {
    "Constitution & Federalism": "https://www.youtube.com/watch?v=Se3D0wkZhXM",
    "Political Concepts": "https://www.youtube.com/watch?v=Se3D0wkZhXM",
    "International Relations": "https://www.youtube.com/watch?v=Se3D0wkZhXM",
    "Public Administration": "https://www.youtube.com/watch?v=Se3D0wkZhXM",
    "Elections & Parties": "https://www.youtube.com/watch?v=K_1ApoUQ26M",
    "Organs of Government": "https://www.youtube.com/watch?v=Se3D0wkZhXM",
    "Nigerian Politics": "https://www.youtube.com/watch?v=qQItJ0e7yno",
  },
  literature: {
    "Literary Terms & Devices": "https://www.youtube.com/watch?v=ucMDibee3qo",
    "Drama": "https://www.youtube.com/watch?v=ucMDibee3qo",
    "Poetry": "https://www.youtube.com/watch?v=ucMDibee3qo",
    "Prose": "https://www.youtube.com/watch?v=tcCXXI_ZqHE",
    "Oral Literature": "https://www.youtube.com/watch?v=JCgXgrLP-xs",
  },
};

export function getTopicVideo(subject: SubjectId, topic: string): string | undefined {
  return TOPIC_VIDEOS[subject]?.[topic];
}

/** Convert a YouTube watch or share link into an embed link for the in-page player. */
export function youtubeEmbedUrl(url: string | undefined): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return match
    ? `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1&playsinline=1`
    : null;
}
