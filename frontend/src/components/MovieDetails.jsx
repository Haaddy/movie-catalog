import TrailerPlayer from '../trailer/TrailerPlayer.jsx'
import MovieSocial from './MovieSocial.jsx'

function MovieDetails({ movie, region }) {
    return (
        <div className="@container">
            <div className="grid gap-5 @2xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
                <TrailerPlayer descriptor={movie.trailer} />
                <MovieSocial movie={movie} region={region} />
            </div>
        </div>
    )
}

export default MovieDetails
