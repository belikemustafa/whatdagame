/**
 * More/less datasets matching Lessgames categories:
 * Google Searches, Spotify Streams, and Movie Ratings.
 */
(function (global) {
  global.MORE_LESS_DATA = {
    google: {
      id: 'google',
      label: 'Google Searches',
      unit: 'monthly searches',
      format: (v) => {
        if (v >= 1e9) return (v / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
        if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
        if (v >= 1e3) return Math.round(v / 1e3) + 'K';
        return String(v);
      },
      items: [
        { name: 'YouTube', sub: 'Video platform', value: 1200000000 },
        { name: 'Weather', sub: 'Daily forecast', value: 650000000 },
        { name: 'ChatGPT', sub: 'AI assistant', value: 410000000 },
        { name: 'Netflix', sub: 'Streaming service', value: 274000000 },
        { name: 'Wordle', sub: 'Daily word game', value: 185000000 },
        { name: 'Minecraft', sub: 'Sandbox video game', value: 112000000 },
        { name: 'Taylor Swift', sub: 'Pop superstar', value: 92000000 },
        { name: 'NBA', sub: 'Basketball league', value: 83000000 },
        { name: 'Bitcoin', sub: 'Cryptocurrency', value: 68000000 },
        { name: 'Spotify', sub: 'Music streaming', value: 151000000 },
        { name: 'Roblox', sub: 'Online game platform', value: 136000000 },
        { name: 'Pizza', sub: 'Italian dish', value: 55000000 },
        { name: 'Lionel Messi', sub: 'Footballer', value: 49500000 },
        { name: 'Fortnite', sub: 'Battle royale game', value: 45000000 },
        { name: 'Chess', sub: 'Strategy board game', value: 37200000 },
        { name: 'Elon Musk', sub: 'Entrepreneur', value: 33500000 },
        { name: 'Coffee', sub: 'Caffeinated brew', value: 24900000 },
        { name: 'Formula 1', sub: 'Motorsport', value: 21400000 },
        { name: 'Sudoku', sub: 'Number puzzle', value: 18500000 },
        { name: 'Yoga', sub: 'Mind-body practice', value: 16600000 },
        { name: 'Ramen', sub: 'Japanese noodle soup', value: 13600000 },
        { name: 'NASA', sub: 'Space agency', value: 11100000 },
        { name: 'Avocado', sub: 'Green fruit', value: 9100000 },
        { name: 'Origami', sub: 'Paper folding art', value: 6100000 },
        { name: 'Northern Lights', sub: 'Aurora borealis', value: 4800000 },
        { name: 'Matcha', sub: 'Green tea powder', value: 7400000 },
        { name: 'Sourdough', sub: 'Fermented bread', value: 3900000 },
        { name: 'Capybara', sub: 'Giant rodent', value: 5400000 },
        { name: 'Mount Everest', sub: 'Highest mountain', value: 3100000 },
        { name: 'Bonsai', sub: 'Miniature trees', value: 2700000 },
        { name: 'Tiramisu', sub: 'Coffee dessert', value: 4200000 },
        { name: 'Vinyl Records', sub: 'Analog music format', value: 1900000 }
      ]
    },
    spotify: {
      id: 'spotify',
      label: 'Spotify Streams',
      unit: 'total streams',
      format: (v) => {
        if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
        if (v >= 1e6) return Math.round(v / 1e6) + 'M';
        return v.toLocaleString();
      },
      items: [
        { name: 'Blinding Lights', sub: 'The Weeknd (2019)', value: 5700000000 },
        { name: 'Shape of You', sub: 'Ed Sheeran (2017)', value: 4520000000 },
        { name: 'Someone You Loved', sub: 'Lewis Capaldi (2018)', value: 3980000000 },
        { name: 'Starboy', sub: 'The Weeknd ft. Daft Punk', value: 3920000000 },
        { name: 'As It Was', sub: 'Harry Styles (2022)', value: 3960000000 },
        { name: 'Sunflower', sub: 'Post Malone & Swae Lee', value: 3890000000 },
        { name: 'Sweater Weather', sub: 'The Neighbourhood', value: 3820000000 },
        { name: 'One Dance', sub: 'Drake ft. Wizkid & Kyla', value: 3680000000 },
        { name: 'Stay', sub: 'The Kid LAROI & Justin Bieber', value: 3560000000 },
        { name: 'Believer', sub: 'Imagine Dragons (2017)', value: 3490000000 },
        { name: 'Dance Monkey', sub: 'Tones and I (2019)', value: 3340000000 },
        { name: 'Closer', sub: 'The Chainsmokers ft. Halsey', value: 3250000000 },
        { name: 'Cruel Summer', sub: 'Taylor Swift (2019)', value: 3120000000 },
        { name: 'Bohemian Rhapsody', sub: 'Queen (1975)', value: 2940000000 },
        { name: 'Bad Guy', sub: 'Billie Eilish (2019)', value: 2820000000 },
        { name: 'Lose Yourself', sub: 'Eminem (2002)', value: 2670000000 },
        { name: 'Flowers', sub: 'Miley Cyrus (2023)', value: 2640000000 },
        { name: 'Mr. Brightside', sub: 'The Killers (2003)', value: 2590000000 },
        { name: 'Smells Like Teen Spirit', sub: 'Nirvana (1991)', value: 2460000000 },
        { name: 'Billie Jean', sub: 'Michael Jackson (1982)', value: 2290000000 },
        { name: 'Take On Me', sub: 'a-ha (1984)', value: 2180000000 },
        { name: 'Seven Nation Army', sub: 'The White Stripes (2003)', value: 1960000000 },
        { name: 'Hotel California', sub: 'Eagles (1976)', value: 1890000000 },
        { name: 'Rolling in the Deep', sub: 'Adele (2010)', value: 2040000000 },
        { name: 'Dreams', sub: 'Fleetwood Mac (1977)', value: 2090000000 },
        { name: 'Africa', sub: 'Toto (1982)', value: 2010000000 },
        { name: 'Still D.R.E.', sub: 'Dr. Dre ft. Snoop Dogg', value: 1740000000 },
        { name: 'Titanium', sub: 'David Guetta ft. Sia', value: 1810000000 },
        { name: 'Levels', sub: 'Avicii (2011)', value: 1060000000 },
        { name: 'Sandstorm', sub: 'Darude (1999)', value: 580000000 }
      ]
    },
    movies: {
      id: 'movies',
      label: 'Movie Ratings',
      unit: 'IMDb rating',
      format: (v) => v.toFixed(1) + ' / 10',
      items: [
        { name: 'The Shawshank Redemption', sub: '1994 · Drama', value: 9.3 },
        { name: 'The Godfather', sub: '1972 · Crime', value: 9.2 },
        { name: 'The Dark Knight', sub: '2008 · Action', value: 9.0 },
        { name: 'Pulp Fiction', sub: '1994 · Crime', value: 8.9 },
        { name: 'Inception', sub: '2010 · Sci-Fi', value: 8.8 },
        { name: 'Interstellar', sub: '2014 · Sci-Fi', value: 8.7 },
        { name: 'Spirited Away', sub: '2001 · Animation', value: 8.6 },
        { name: 'Parasite', sub: '2019 · Thriller', value: 8.5 },
        { name: 'Whiplash', sub: '2014 · Drama', value: 8.5 },
        { name: 'Spider-Man: Into the Spider-Verse', sub: '2018 · Animation', value: 8.4 },
        { name: 'Toy Story', sub: '1995 · Animation', value: 8.3 },
        { name: 'Jurassic Park', sub: '1993 · Adventure', value: 8.2 },
        { name: 'The Grand Budapest Hotel', sub: '2014 · Comedy', value: 8.1 },
        { name: 'Dune: Part One', sub: '2021 · Sci-Fi', value: 8.0 },
        { name: 'Avatar', sub: '2009 · Sci-Fi', value: 7.9 },
        { name: 'The Social Network', sub: '2010 · Biography', value: 7.8 },
        { name: 'Get Out', sub: '2017 · Horror', value: 7.8 },
        { name: 'Top Gun: Maverick', sub: '2022 · Action', value: 8.2 },
        { name: 'Superbad', sub: '2007 · Comedy', value: 7.6 },
        { name: 'Shrek', sub: '2001 · Animation', value: 7.9 },
        { name: 'Frozen', sub: '2013 · Animation', value: 7.4 },
        { name: 'The Hunger Games', sub: '2012 · Sci-Fi', value: 7.2 },
        { name: 'Barbie', sub: '2023 · Comedy', value: 6.8 },
        { name: 'Venom', sub: '2018 · Action', value: 6.6 },
        { name: 'Fast & Furious', sub: '2009 · Action', value: 6.5 },
        { name: 'The Mummy', sub: '1999 · Adventure', value: 7.1 },
        { name: 'Jumanji: Welcome to the Jungle', sub: '2017 · Adventure', value: 6.9 },
        { name: 'Cars', sub: '2006 · Animation', value: 7.3 },
        { name: 'Minions', sub: '2015 · Animation', value: 6.4 },
        { name: 'Twilight', sub: '2008 · Fantasy', value: 5.3 }
      ]
    },
    populations: {
      id: 'populations',
      label: 'Populations',
      unit: 'residents (2026)',
      format: (v) => {
        if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
        if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
        return Math.round(v / 1e3) + 'K';
      },
      items: [
        { name: 'India', sub: 'South Asia', value: 1476625000 },
        { name: 'China', sub: 'East Asia', value: 1412914000 },
        { name: 'United States', sub: 'North America', value: 349035000 },
        { name: 'Indonesia', sub: 'Southeast Asia', value: 287886000 },
        { name: 'Nigeria', sub: 'West Africa', value: 237000000 },
        { name: 'Brazil', sub: 'South America', value: 218000000 },
        { name: 'Bangladesh', sub: 'South Asia', value: 176000000 },
        { name: 'Mexico', sub: 'North America', value: 131000000 },
        { name: 'Japan', sub: 'East Asia', value: 122500000 },
        { name: 'Philippines', sub: 'Southeast Asia', value: 119000000 },
        { name: 'Egypt', sub: 'North Africa', value: 117000000 },
        { name: 'Vietnam', sub: 'Southeast Asia', value: 101000000 },
        { name: 'Turkey', sub: 'Eurasia', value: 87600000 },
        { name: 'Germany', sub: 'Central Europe', value: 84200000 },
        { name: 'Thailand', sub: 'Southeast Asia', value: 71600000 },
        { name: 'United Kingdom', sub: 'Western Europe', value: 69100000 },
        { name: 'France', sub: 'Western Europe', value: 66600000 },
        { name: 'South Africa', sub: 'Southern Africa', value: 64000000 },
        { name: 'Italy', sub: 'Southern Europe', value: 58700000 },
        { name: 'South Korea', sub: 'East Asia', value: 51600000 },
        { name: 'Spain', sub: 'Southern Europe', value: 49100000 },
        { name: 'Argentina', sub: 'South America', value: 46200000 },
        { name: 'Canada', sub: 'North America', value: 41600000 },
        { name: 'Poland', sub: 'Central Europe', value: 37500000 },
        { name: 'Australia', sub: 'Oceania', value: 27400000 },
        { name: 'Netherlands', sub: 'Western Europe', value: 18100000 },
        { name: 'Sweden', sub: 'Northern Europe', value: 10600000 },
        { name: 'Switzerland', sub: 'Central Europe', value: 9000000 },
        { name: 'Singapore', sub: 'Southeast Asia', value: 6100000 },
        { name: 'New Zealand', sub: 'Oceania', value: 5350000 },
        { name: 'Iceland', sub: 'North Atlantic', value: 400000 }
      ]
    },
    youtube: {
      id: 'youtube',
      label: 'YouTube Subs',
      unit: 'subscribers (Dec 2026)',
      format: (v) => (v / 1e6).toFixed(v >= 100e6 ? 0 : 1).replace(/\.0$/, '') + 'M',
      items: [
        { name: 'MrBeast', sub: 'United States · Entertainment', value: 529000000 },
        { name: 'T-Series', sub: 'India · Music', value: 317000000 },
        { name: 'Cocomelon', sub: 'United States · Kids', value: 203000000 },
        { name: 'SET India', sub: 'India · Entertainment', value: 190000000 },
        { name: 'Vlad and Niki', sub: 'Kids & Family', value: 151000000 },
        { name: 'Stokes Twins', sub: 'United States · Comedy', value: 150000000 },
        { name: 'Kids Diana Show', sub: 'Kids & Family', value: 139000000 },
        { name: 'KIMPRO', sub: 'South Korea · Shorts', value: 135000000 },
        { name: 'Like Nastya', sub: 'Kids & Family', value: 129000000 },
        { name: 'PewDiePie', sub: 'Sweden · Gaming', value: 111000000 },
        { name: 'BLACKPINK', sub: 'South Korea · Music', value: 97000000 },
        { name: 'UR · Cristiano', sub: 'Portugal · Sports', value: 78200000 },
        { name: 'Justin Bieber', sub: 'Canada · Music', value: 77100000 },
        { name: 'BTS (BANGTANTV)', sub: 'South Korea · Music', value: 80500000 },
        { name: 'Taylor Swift', sub: 'United States · Music', value: 63000000 },
        { name: 'EminemMusic', sub: 'United States · Music', value: 65200000 },
        { name: 'Ariana Grande', sub: 'United States · Music', value: 56900000 },
        { name: 'Ed Sheeran', sub: 'United Kingdom · Music', value: 56100000 },
        { name: 'Mark Rober', sub: 'United States · Science', value: 68400000 },
        { name: 'IShowSpeed', sub: 'United States · Streaming', value: 41500000 },
        { name: 'Selena Gomez', sub: 'United States · Music', value: 35700000 },
        { name: 'Veritasium', sub: 'Science & Education', value: 18400000 },
        { name: 'MKBHD', sub: 'United States · Tech', value: 20200000 },
        { name: 'Kylie Jenner', sub: 'United States · Lifestyle', value: 12000000 }
      ]
    }
  };
})(window);
