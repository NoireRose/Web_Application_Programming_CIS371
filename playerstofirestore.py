#Some of this code was adapted from slides from my CIS 437 class from Professor Fredricks
#The code was changed and adapted to how I need to use it
#The only thing really borrowed was how to setup functions_framework and requests.get setup
#For how to write to firebase and getting credentials was learned through the firebase doucmentation
#The api used was https://ncaa-api.henrygd.me/openapi where it details how to access the ncaa api and pull what you want
import functions_framework
import requests
import time
import firebase_admin
from firebase_admin import credentials
from firebase_admin import firestore

cred = credentials.Certificate("/Users/noahbates/Downloads/cis-371-project-div2sports-firebase-adminsdk-fbsvc-cb73bdd537.json")
firebase_admin.initialize_app(cred)
db = firestore.client(database_id="default")

@functions_framework.http
def get_d2_football_stats(request):
    #athletes are stored in a dictionary and the player name is the key and the values are the stats and information that identify a player
    athletes = {}
    count = 0
    stats = []
    #Urls are stored in a list to accesss each one
    urls = ["https://ncaa-api.henrygd.me/stats/football/d2/current/individual/751", "https://ncaa-api.henrygd.me/stats/football/d2/current/individual/453", "https://ncaa-api.henrygd.me/stats/football/d2/current/individual/751" , "https://ncaa-api.henrygd.me/stats/football/d2/current/individual/752",
    "https://ncaa-api.henrygd.me/stats/football/d2/current/individual/750", "https://ncaa-api.henrygd.me/stats/football/d2/current/individual/455", "https://ncaa-api.henrygd.me/stats/football/d2/current/individual/469"]
    headers = {'accept':'application/json'}
    for url in urls:
        r = requests.get(url, headers=headers)
        stats.append(r.json())
        count += 1
        #sleep is used because the API only allows 5 requests per second
        if count == 5:
            time.sleep(1)
    for category in stats:
        for player in category["data"]:
            playerName = player["Name"]
            player.pop("Rank")

            if playerName not in athletes:
                athletes[playerName] = player
            else:
                athletes[playerName].update(player)

    for players in athletes:
        db.collection("players").add(athletes[players])
    return("finished")

