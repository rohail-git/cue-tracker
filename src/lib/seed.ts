'use client';

import { db } from '@/lib/db';
import type { MediaWork, Container, AtomicUnit, Edition } from '@/types';

export function seedDatabase() {
  if (typeof window === 'undefined') return;
  
  const existing = db.mediaWorks.getAll();
  if (existing.length > 0) return;

  console.log('Seeding database with sample data...');

  // Sample Media Works
  const works: Omit<MediaWork, 'id' | 'createdAt' | 'updatedAt'>[] = [
    // TV Shows
    {
      type: 'show',
      title: 'Breaking Bad',
      originalTitle: 'Breaking Bad',
      year: 2008,
      overview: 'A high school chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine in order to secure his family\'s future.',
      posterPath: '/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
      backdropPath: '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg',
      genres: ['Crime', 'Drama', 'Thriller'],
      creators: [
        { id: 'c1', name: 'Vince Gilligan', role: 'creator', mediaWorkIds: [] },
        { id: 'c2', name: 'Bryan Cranston', role: 'actor', mediaWorkIds: [] },
        { id: 'c3', name: 'Aaron Paul', role: 'actor', mediaWorkIds: [] },
      ],
      externalIds: { tmdb: '1396', imdb: 'tt0903747' },
      status: 'ended',
      totalUnits: 62,
      unitLabel: 'episode',
      metadata: { network: 'AMDb', seasons: 5 },
    },
    {
      type: 'show',
      title: 'The Office (US)',
      originalTitle: 'The Office',
      year: 2005,
      overview: 'A mockumentary on a group of typical office workers, where the workday consists of ego clashes, inappropriate behavior, and tedium.',
      posterPath: '/qWnJzyZhyy74JpznNVwWJI9KlpT.jpg',
      backdropPath: '/3Eiy4tZ175m0jiixJO7L75pAq8c.jpg',
      genres: ['Comedy'],
      creators: [
        { id: 'c4', name: 'Greg Daniels', role: 'creator', mediaWorkIds: [] },
        { id: 'c5', name: 'Steve Carell', role: 'actor', mediaWorkIds: [] },
      ],
      externalIds: { tmdb: '2316', imdb: 'tt0386676' },
      status: 'ended',
      totalUnits: 201,
      unitLabel: 'episode',
      metadata: { network: 'NBC', seasons: 9 },
    },
    // Anime
    {
      type: 'anime',
      title: 'Attack on Titan',
      originalTitle: 'Shingeki no Kyojin',
      year: 2013,
      overview: 'Humanity lives in cities surrounded by enormous walls that protect them from giant man-eating humanoids known as Titans.',
      posterPath: '/1hRoyzDtpgMU7Dz4JF22RANzQO7.jpg',
      backdropPath: '/evs9z7ZkZ1G7oOA1RrHRVj5l6X5.jpg',
      genres: ['Action', 'Drama', 'Fantasy'],
      creators: [
        { id: 'c6', name: 'Hajime Isayama', role: 'mangaka', mediaWorkIds: [] },
        { id: 'c7', name: 'Wit Studio', role: 'studio', mediaWorkIds: [] },
        { id: 'c8', name: 'MAPPA', role: 'studio', mediaWorkIds: [] },
      ],
      externalIds: { anilist: '16498', mal: '16498' },
      status: 'ended',
      totalUnits: 87,
      unitLabel: 'episode',
      metadata: { seasons: 4, cours: 4 },
    },
    // Manga
    {
      type: 'manga',
      title: 'One Piece',
      originalTitle: 'One Piece',
      year: 1997,
      overview: 'Monkey D. Luffy and his pirate crew explore the Grand Line in search of the ultimate treasure known as "One Piece".',
      posterPath: '/manga/one-piece.jpg',
      backdropPath: undefined,
      genres: ['Adventure', 'Fantasy', 'Action'],
      creators: [
        { id: 'c9', name: 'Eiichiro Oda', role: 'mangaka', mediaWorkIds: [] },
      ],
      externalIds: { anilist: '303', mal: '13', mangadex: 'a96676e5-8ae2-4253-b1d0-9d7798207a37' },
      status: 'ongoing',
      totalUnits: 1100,
      unitLabel: 'chapter',
      metadata: { volumes: 108, magazine: 'Weekly Shonen Jump' },
    },
    // Comics
    {
      type: 'comic',
      title: 'The Amazing Spider-Man (2025)',
      originalTitle: 'The Amazing Spider-Man',
      year: 2025,
      overview: 'Peter Parker continues his journey as Spider-Man in a new era of Marvel comics.',
      posterPath: '/comics/amazing-spiderman-2025.jpg',
      backdropPath: undefined,
      genres: ['Superhero', 'Action', 'Adventure'],
      creators: [
        { id: 'c10', name: 'Justina Ireland', role: 'writer', mediaWorkIds: [] },
        { id: 'c11', name: 'Jose Carlos Silva', role: 'artist', mediaWorkIds: [] },
      ],
      externalIds: { comicvine: '4050-123456', marvel: '75960620534700121' },
      status: 'ongoing',
      totalUnits: 24,
      unitLabel: 'issue',
      metadata: { publisher: 'Marvel Comics', volume: 7 },
    },
    {
      type: 'comic',
      title: 'The Flash: Rebirth',
      originalTitle: 'The Flash: Rebirth',
      year: 2009,
      overview: 'Barry Allen returns to the DC Universe after years of absence, bringing the Speed Force back with him.',
      posterPath: '/comics/flash-rebirth.jpg',
      backdropPath: undefined,
      genres: ['Superhero', 'Action', 'Sci-Fi'],
      creators: [
        { id: 'c12', name: 'Geoff Johns', role: 'writer', mediaWorkIds: [] },
        { id: 'c13', name: 'Ethan Van Sciver', role: 'artist', mediaWorkIds: [] },
      ],
      externalIds: { comicvine: '4050-789012', dc: 'FLASHREBIRTH' },
      status: 'ended',
      totalUnits: 6,
      unitLabel: 'issue',
      metadata: { publisher: 'DC Comics', volume: 1 },
    },
    // Games
    {
      type: 'game',
      title: 'The Witcher 3: Wild Hunt',
      originalTitle: 'The Witcher 3: Wild Hunt',
      year: 2015,
      overview: 'As war rages on throughout the Northern Realms, you take on the greatest contract of your life — tracking down the Child of Prophecy, a living weapon that can alter the shape of the world.',
      posterPath: '/games/witcher3.jpg',
      backdropPath: '/games/witcher3-backdrop.jpg',
      genres: ['RPG', 'Open World', 'Action'],
      creators: [
        { id: 'c14', name: 'CD Projekt Red', role: 'developer', mediaWorkIds: [] },
        { id: 'c15', name: 'Andrzej Sapkowski', role: 'writer', mediaWorkIds: [] },
      ],
      externalIds: { igdb: '1942', steam: '292030', gog: '1207658769' },
      status: 'ended',
      totalUnits: 18,
      unitLabel: 'chapter',
      metadata: { developer: 'CD Projekt Red', platforms: ['PC', 'PS4', 'Xbox One', 'Switch'] },
    },
    {
      type: 'game',
      title: 'Onimusha: Way of the Sword',
      originalTitle: 'Onimusha: Way of the Sword',
      year: 2006,
      overview: 'A samurai action game set in feudal Japan with supernatural elements.',
      posterPath: '/games/onimusha.jpg',
      backdropPath: undefined,
      genres: ['Action', 'Adventure', 'Hack and Slash'],
      creators: [
        { id: 'c16', name: 'Capcom', role: 'developer', mediaWorkIds: [] },
      ],
      externalIds: { igdb: '3456', ps2: 'SLUS-21426' },
      status: 'ended',
      totalUnits: 23,
      unitLabel: 'chapter',
      metadata: { developer: 'Capcom', platforms: ['PS2'] },
    },
    // Movies
    {
      type: 'movie',
      title: 'The Dark Knight',
      originalTitle: 'The Dark Knight',
      year: 2008,
      overview: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
      posterPath: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
      backdropPath: '/hqkIcbrOHL86UncnHIsHVcVmzue.jpg',
      genres: ['Action', 'Crime', 'Drama', 'Thriller'],
      creators: [
        { id: 'c17', name: 'Christopher Nolan', role: 'director', mediaWorkIds: [] },
        { id: 'c18', name: 'Christian Bale', role: 'actor', mediaWorkIds: [] },
        { id: 'c19', name: 'Heath Ledger', role: 'actor', mediaWorkIds: [] },
      ],
      externalIds: { tmdb: '155', imdb: 'tt0468569' },
      status: 'ended',
      totalUnits: 1,
      unitLabel: 'movie',
      metadata: { runtime: 152, director: 'Christopher Nolan' },
    },
    {
      type: 'movie',
      title: 'The Dark Knight Rises',
      originalTitle: 'The Dark Knight Rises',
      year: 2012,
      overview: 'Eight years after the Joker\'s reign of anarchy, Batman is forced from his exile with the help of the enigmatic Selina Kyle to save Gotham City from the brutal guerrilla terrorist Bane.',
      posterPath: '/vzvIJgAO2c8V3Sm5jXJmLxqZQz.jpg',
      backdropPath: '/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg',
      genres: ['Action', 'Thriller'],
      creators: [
        { id: 'c17', name: 'Christopher Nolan', role: 'director', mediaWorkIds: [] },
        { id: 'c18', name: 'Christian Bale', role: 'actor', mediaWorkIds: [] },
        { id: 'c20', name: 'Tom Hardy', role: 'actor', mediaWorkIds: [] },
      ],
      externalIds: { tmdb: '49026', imdb: 'tt1345836' },
      status: 'ended',
      totalUnits: 1,
      unitLabel: 'movie',
      metadata: { runtime: 165, director: 'Christopher Nolan' },
    },
    // Novels
    {
      type: 'novel',
      title: 'The Name of the Wind',
      originalTitle: 'The Name of the Wind',
      year: 2007,
      overview: 'The story of Kvothe, from his childhood in a troupe of traveling players to his years as a notorious magician and musician.',
      posterPath: '/novels/name-of-wind.jpg',
      backdropPath: undefined,
      genres: ['Fantasy', 'Epic Fantasy'],
      creators: [
        { id: 'c21', name: 'Patrick Rothfuss', role: 'author', mediaWorkIds: [] },
      ],
      externalIds: { openlibrary: 'OL12345W', isbn: '9780756404741', googlebooks: 'ABC123' },
      status: 'ongoing',
      totalUnits: 94,
      unitLabel: 'chapter',
      metadata: { series: 'The Kingkiller Chronicle', book: 1, author: 'Patrick Rothfuss' },
    },
  ];

  const createdWorks = works.map(w => db.mediaWorks.create(w));
  console.log(`Created ${createdWorks.length} media works`);

  // Create containers and atomic units for a few works
  const breakingBad = createdWorks.find(w => w.title === 'Breaking Bad');
  if (breakingBad) {
    // Seasons
    for (let s = 1; s <= 5; s++) {
      const episodeCount = s === 1 ? 7 : s === 2 ? 13 : s === 3 ? 13 : s === 4 ? 13 : 16;
      const season = db.containers.create({
        type: 'season',
        title: `Season ${s}`,
        mediaWorkId: breakingBad.id,
        order: s,
        totalUnits: episodeCount,
        unitLabel: 'episode',
        metadata: { seasonNumber: s },
      });

      // Episodes
      const episodes: Omit<AtomicUnit, 'id' | 'createdAt' | 'updatedAt'>[] = [];
      for (let e = 1; e <= episodeCount; e++) {
        episodes.push({
          mediaWorkId: breakingBad.id,
          containerId: season.id,
          type: 'episode',
          number: e,
          absoluteNumber: (s - 1) * 13 + e,
          title: `Episode ${e}`,
          order: e,
          externalIds: {},
          metadata: { season: s, episode: e },
        });
      }
      db.atomicUnits.createBulk(episodes);

      // Link episodes to season
      const createdEpisodes = db.atomicUnits.getByMediaWork(breakingBad.id).filter(u => u.containerId === season.id);
      db.containerAtomicUnits.createBulk(
        createdEpisodes.map((ep, i) => ({
          containerId: season.id,
          atomicUnitId: ep.id,
          order: i + 1,
        }))
      );
    }

    // Series container
    const seriesContainer = db.containers.create({
      type: 'season', // Using season as top-level for TV
      title: 'Breaking Bad (Complete Series)',
      mediaWorkId: breakingBad.id,
      order: 0,
      totalUnits: 62,
      unitLabel: 'episode',
      metadata: { isSeries: true },
    });
  }

  const witcher3 = createdWorks.find(w => w.title === 'The Witcher 3: Wild Hunt');
  if (witcher3) {
    // Chapters
    const chapterNames = [
      'Prologue: Kaer Morhen', 'Chapter 1: Lilac and Gooseberries', 'Chapter 2: The Trail of Blood',
      'Chapter 3: The Child of Prophecy', 'Chapter 4: The Witcher of Vizima', 'Chapter 5: The Battle of Kaer Morhen',
      'Chapter 6: The Isle of Mists', 'Chapter 7: The Sunstone', 'Chapter 8: The Sword of Destiny',
      'Chapter 9: The Emperor', 'Chapter 10: The Battle of Kaer Morhen (Part 2)', 'Chapter 11: The Child of Prophecy (Part 2)',
      'Chapter 12: The Trail of Blood (Part 2)', 'Chapter 13: The Witcher of Vizima (Part 2)', 'Chapter 14: The Sunstone (Part 2)',
      'Chapter 15: The Sword of Destiny (Part 2)', 'Chapter 16: The Emperor (Part 2)', 'Chapter 17: Final Preparations', 'Chapter 18: Epilogue'
    ];

    const chapters: Omit<AtomicUnit, 'id' | 'createdAt' | 'updatedAt'>[] = chapterNames.map((name, i) => ({
      mediaWorkId: witcher3.id,
      type: 'chapter',
      number: i + 1,
      title: name,
      order: i + 1,
      externalIds: {},
      metadata: { chapterNumber: i + 1 },
    }));
    db.atomicUnits.createBulk(chapters);

    const createdChapters = db.atomicUnits.getByMediaWork(witcher3.id);
    const campaignContainer = db.containers.create({
      type: 'campaign',
      title: 'Main Campaign',
      mediaWorkId: witcher3.id,
      order: 1,
      totalUnits: createdChapters.length,
      unitLabel: 'chapter',
      metadata: { isMainStory: true },
    });

    db.containerAtomicUnits.createBulk(
      createdChapters.map((ch, i) => ({
        containerId: campaignContainer.id,
        atomicUnitId: ch.id,
        order: i + 1,
      }))
    );
  }

  const flashRebirth = createdWorks.find(w => w.title === 'The Flash: Rebirth');
  if (flashRebirth) {
    // Issues
    const issues: Omit<AtomicUnit, 'id' | 'createdAt' | 'updatedAt'>[] = [];
    for (let i = 1; i <= 6; i++) {
      issues.push({
        mediaWorkId: flashRebirth.id,
        type: 'issue',
        number: i,
        title: `Issue #${i}`,
        order: i,
        externalIds: {},
        metadata: { issueNumber: i },
      });
    }
    db.atomicUnits.createBulk(issues);

    const createdIssues = db.atomicUnits.getByMediaWork(flashRebirth.id);
    
    // TPB Container
    const tpb = db.containers.create({
      type: 'tpb',
      title: 'The Flash: Rebirth (TPB)',
      mediaWorkId: flashRebirth.id,
      order: 1,
      totalUnits: 6,
      unitLabel: 'issue',
      metadata: { format: 'Trade Paperback', collects: '#1-6' },
    });

    db.containerAtomicUnits.createBulk(
      createdIssues.map((issue, i) => ({
        containerId: tpb.id,
        atomicUnitId: issue.id,
        order: i + 1,
      }))
    );

    // DC Compact Edition
    const compactEdition = db.editions.create({
      mediaWorkId: flashRebirth.id,
      type: 'collected',
      title: 'The Flash: Rebirth – DC Compact Comics Edition',
      format: 'compact',
      isbn: '9781779500000',
      volume: 1,
      issueRange: '#1-6',
      coverPath: '/comics/flash-rebirth-compact.jpg',
      publisher: 'DC Comics',
      releaseDate: '2023-01-01',
      pageCount: 168,
      price: 9.99,
      owned: true,
      wishlist: false,
      metadata: { collects: ['The Flash: Rebirth #1-6', 'The Flash (Vol. 3) #1-7', 'Flash: Secret Files and Origins (2010)'] },
    });

    db.editionAtomicUnits.createBulk(
      createdIssues.map((issue, i) => ({
        editionId: compactEdition.id,
        atomicUnitId: issue.id,
        order: i + 1,
      }))
    );
  }

  // The Dark Knight Trilogy
  const darkKnight = createdWorks.find(w => w.title === 'The Dark Knight');
  const darkKnightRises = createdWorks.find(w => w.title === 'The Dark Knight Rises');
  if (darkKnight && darkKnightRises) {
    const trilogy = db.containers.create({
      type: 'trilogy',
      title: 'The Dark Knight Trilogy',
      mediaWorkId: darkKnight.id, // Using first movie as parent
      order: 1,
      totalUnits: 3,
      unitLabel: 'movie',
      metadata: { movies: ['Batman Begins', 'The Dark Knight', 'The Dark Knight Rises'] },
    });

    // Create atomic units for trilogy (movies as parts)
    const trilogyParts: Omit<AtomicUnit, 'id' | 'createdAt' | 'updatedAt'>[] = [
      { mediaWorkId: darkKnight.id, type: 'movie', number: 1, title: 'Batman Begins', order: 1, externalIds: {}, metadata: { part: 1 } },
      { mediaWorkId: darkKnight.id, type: 'movie', number: 2, title: 'The Dark Knight', order: 2, externalIds: {}, metadata: { part: 2 } },
      { mediaWorkId: darkKnightRises.id, type: 'movie', number: 3, title: 'The Dark Knight Rises', order: 3, externalIds: {}, metadata: { part: 3 } },
    ];
    db.atomicUnits.createBulk(trilogyParts);
  }

  // Franchise
  const batmanFranchise = db.franchises.create({
    name: 'Batman',
    description: 'The Dark Knight franchise spanning comics, movies, games, and TV',
    mediaWorkIds: createdWorks.filter(w => 
      ['The Dark Knight', 'The Dark Knight Rises', 'The Amazing Spider-Man (2025)'].includes(w.title)
    ).map(w => w.id),
  });

  console.log('Database seeded successfully!');
  
  return {
    works: createdWorks.length,
    containers: db.containers.getAll().length,
    atomicUnits: db.atomicUnits.getAll().length,
    editions: db.editions.getAll().length,
  };
}

export function clearDatabase() {
  if (typeof window === 'undefined') return;
  db.clearAll();
  console.log('Database cleared');
}