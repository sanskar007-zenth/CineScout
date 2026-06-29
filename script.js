const searchBtn = document.querySelector(".search-btn");
const input = document.querySelector(".search-input");
const results = document.querySelector("#results");
const mainLayout = document.querySelector(".main-layout");
const hero = document.querySelector(".hero");

searchBtn.addEventListener("click", () => {
    console.log("Search clicked");
    console.log(input.value);
     getMovie(input.value);
});


async function getMovie(movieName) {

    let movieCards = "";
    hero.style.display = "none";
mainLayout.style.display = "none";

     results.innerHTML = `
<h2 style="text-align:center;">Loading...</h2>
`;
    const response = await fetch(
        `https://www.omdbapi.com/?apikey=cc243af4&s=${movieName}`
    );
    const data = await response.json();

    console.log(data);
    if (data.Response === "False") {
    results.innerHTML = `
        <h2>Movie not found</h2>
    `;
    return;
}

data.Search.forEach(movie => {

    movieCards += `
        <div class="search-card"data-id="${movie.imdbID}">
            <img src="${movie.Poster}" alt="${movie.Title}">
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>
        </div>
    `;
});
const trailerUrl = await getTrailer(data.Title, data.Year);

results.innerHTML = `
    <div class="search-grid">
        ${movieCards}
    </div>
`;

const cards = document.querySelectorAll(".search-card");

cards.forEach(card => {

    card.addEventListener("click", () => {
         getMovieDetails(card.dataset.id);
    });

});
}

async function getTrailer(movieTitle, movieYear) {

   const response = await fetch(
`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${movieTitle}+${movieYear}+official+trailer&type=video&maxResults=1&key=AIzaSyAg55owoJusBG0zCWfnpMkythYtLZmzmM8`
);
    const data = await response.json();

    if (!data.items.length) {
    return null;
}
    const videoId = data.items[0].id.videoId;
    return `https://www.youtube.com/embed/${videoId}`;
}


async function getMovieDetails(imdbID) {

    const response = await fetch(
        `https://www.omdbapi.com/?apikey=cc243af4&i=${imdbID}`
    );

    const data = await response.json();

    const trailerUrl = await getTrailer(data.Title);

   const posterHTML =
    data.Poster === "N/A"
    ? `
        <div class="no-poster">
            <div class="poster-icon">NO IMAGE</div>
            <p>Poster Not Available</p>
        </div>
      `
    : `<img src="${data.Poster}" alt="${data.Title}">`;

   results.innerHTML = `
   <button class="back-btn">
        ← Back
    </button>

<div class="movie-result">
 
    ${posterHTML}
    <div class="movie-info">

        <h2>${data.Title}</h2>
        <div class="imdb-rating">
    ⭐ IMDb ${data.imdbRating}
</div>
        <p><strong>📅 Year:</strong> ${data.Year}</p>
        <p><strong>🎭 Genre:</strong> ${data.Genre}</p>
        <p><strong>🎬 Director:</strong> ${data.Director}</p>
        <p><strong>👥 Actors:</strong> ${data.Actors}</p>
        <p><strong>⏱ Runtime:</strong> ${data.Runtime}</p>
        <p><strong>🏆 Awards:</strong> ${data.Awards}</p>
        <p>${data.Plot}</p>
        <div class="trailer-section">
    <h3>🎬 Official Trailer</h3>

    <iframe
        src="${trailerUrl}"
        title="Official Trailer"
        allowfullscreen>
    </iframe>
    <a href="https://www.youtube.com/results?search_query=${data.Title}+official+trailer"
   target="_blank"
   class="watch-youtube">
    Open on YouTube
</a>
</div>
<button class="fav-btn">
    ❤️ Add To Favorites
</button>

    </div>
</div>
`;

document.querySelector(".back-btn")
.addEventListener("click", () => {

    getMovie(input.value);
});

const favBtn = document.querySelector(".fav-btn");

favBtn.addEventListener("click", () => {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    const alreadyExists = favorites.some(
    movie => movie.imdbID === data.imdbID
);

if(!alreadyExists){
    favorites.push(data);
}

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    alert("Added to favorites");
});
}

const favoritesLink =
document.querySelector("#favorites-link");

favoritesLink.addEventListener("click", (e) => {

    e.preventDefault();
    hero.style.display = "none";
    mainLayout.style.display = "none";

    const favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

    console.log(favorites);

    let movieCards = "";

favorites.forEach(movie => {

    movieCards += `
        <div class="search-card">
            <img src="${movie.Poster}">
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>
            <button class="remove-btn" data-id="${movie.imdbID}">
        🗑 Remove
    </button>

        </div>
    `;
});

results.innerHTML = `
<div class="search-grid">
    ${movieCards}
</div>
`;

const removeBtns =
document.querySelectorAll(".remove-btn");

removeBtns.forEach(btn => {

    btn.addEventListener("click", () => {

        const movieId = btn.dataset.id;

        let favorites =
       JSON.parse(localStorage.getItem("favorites")) || [];

       favorites = favorites.filter(movie => {
    return movie.imdbID !== movieId;


});
localStorage.setItem(
    "favorites",
    JSON.stringify(favorites)
);
favoritesLink.click();
    });
});

});

const homeLink = document.querySelector("#home-link");

homeLink.addEventListener("click", (e) => {
    e.preventDefault();

    hero.style.display = "flex";
    mainLayout.style.display = "block";

    results.innerHTML = "";
});