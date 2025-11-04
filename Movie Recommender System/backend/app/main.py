# uvicorn main:app --reload 

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pickle
import numpy as np

# Load preprocessed data and similarity matrix
movie_df = pickle.load(open('artifacts/movie_list.pkl', 'rb'))
similarity = pickle.load(open('artifacts/similarity_list.pkl', 'rb'))

app = FastAPI()

# Request body model
class MovieQuery(BaseModel):
    title: str

@app.post("/recommend")
def recommend_movies(query: MovieQuery):
    title = query.title
    # Validate the movie title
    if title not in list(movie_df['title']):
        raise HTTPException(status_code=404, detail="Movie not found")

    index = movie_df[movie_df['title'] == title].index[0]
    distances = list(enumerate(similarity[index]))
    # Sort by similarity
    sorted_movies = sorted(distances, reverse=True, key=lambda x: x[1])
    recommendations = []
    for i in sorted_movies[1:6]:
        recommended_title = movie_df.iloc[i[0]].title
        recommendations.append(recommended_title)
    return {"recommendations": recommendations}
