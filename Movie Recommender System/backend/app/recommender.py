import pandas as pd
import numpy as np
import ast
import pickle
from nltk.stem.porter import PorterStemmer
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def convert_genres(text):
    l = []
    for i in ast.literal_eval(text):
        l.append(i['name'])
    return l

def convert_keywords(text):
    l = []
    for i in ast.literal_eval(text):
        l.append(i['name'])
    return l

def convert_cast(text):
    l = []
    count = 0
    for i in ast.literal_eval(text):
        if count < 3:
            l.append(i['name'])
        count += 1
    return l

def fetch_director(text):
    l = []
    for i in ast.literal_eval(text):
        if i['job'] == 'Director':
            l.append(i['name'])
            break
    return l

def remove_space(word):
    l = []
    for i in word:
        l.append(i.replace(" ", ""))
    return l

def stems(text):
    ps = PorterStemmer()
    l = []
    for i in text.split():
        l.append(ps.stem(i))
    return " ".join(l)

def preprocess():
    movies = pd.read_csv('data/tmdb_5000_movies.csv')
    credits = pd.read_csv('data/tmdb_5000_credits.csv')
    movies = movies.merge(credits, on='title')
    movies = movies[['movie_id','title','overview','genres','keywords','cast','crew']]
    movies.dropna(inplace=True)

    movies['genres'] = movies['genres'].apply(convert_genres)
    movies['keywords'] = movies['keywords'].apply(convert_keywords)
    movies['cast'] = movies['cast'].apply(convert_cast)
    movies['crew'] = movies['crew'].apply(fetch_director)
    movies['overview'] = movies['overview'].apply(lambda x: x.split())

    movies['cast'] = movies['cast'].apply(remove_space)
    movies['genres'] = movies['genres'].apply(remove_space)
    movies['crew'] = movies['crew'].apply(remove_space)
    movies['overview'] = movies['overview'].apply(remove_space)
    movies['keywords'] = movies['keywords'].apply(remove_space)

    movies['tags'] = movies['overview'] + movies['genres'] + movies['keywords'] + movies['cast'] + movies['crew']
    movie_df = movies[['movie_id','title', 'tags']]
    movie_df['tags'] = movie_df['tags'].apply(lambda x: " ".join(x))
    movie_df['tags'] = movie_df['tags'].apply(lambda x: x.lower())
    movie_df['tags'] = movie_df['tags'].apply(stems)

    cv = CountVectorizer(max_features=5000, stop_words='english')
    vector = cv.fit_transform(movie_df['tags']).toarray()

    similarity = cosine_similarity(vector)

    # Pickle
    pickle.dump(movie_df, open('artifacts/movie_list.pkl', 'wb'))
    pickle.dump(similarity, open('artifacts/similarity_list.pkl', 'wb'))
    print("Pickle files created in artifacts/ directory!")

if __name__ == "__main__":
    preprocess()
