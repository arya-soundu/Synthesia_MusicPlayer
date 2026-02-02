import axios from "axios";
const getSongs = async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.jamendo.com/v3.0/tracks/?client_id=d3fb8858&format=jsonpretty&limit=15",
    );
    const data = response.data;
    res.status(200).json(data);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
};

const getPlaylistByTag = async (req, res) => {
  try {
    const tag = (req.params.tag || req.query.tag || "").toString().trim();
    if (!tag) {
      return res.status(400).json({ message: "Missing tag parameters!" });
    }
    const limit = parseInt(req.query.limit ?? "10", 10) || 10;
    const clientID = "d3fb8858";
    const params = {
      client_id: clientID,
      format: "jsonpretty",
      limit: limit,
      tags: tag,
    };
    const response = await axios.get(`https://api.jamendo.com/v3.0/tracks/`, {
      params,
    });
    return res.status(200).json(response.data);
  } catch (error) {
    console.error(
      getPlaylistByTag,
      error?.response?.data ?? error.message ?? error,
    );
    res.status(500).json({ message: "Failed to fetch playlist" });
  }
};

const toggleFavourites = async (req, res) => {
  try {
    const user = req.user;
    const song = req.body.song;

    const exists = user.favourites.find((fav) => fav.id === song.id);
    if (exists) {
      user.favourites = user.favourites.filter((fav) => fav.id !== song.id);
    } else {
      user.favourites.push(song);
    }

    await user.save();
    return res.status(200).json(user.favourites);
  } catch (error) {
    console.error("Toggle Favourites Error:", error);
    res
      .status(500)
      .json({ message: "Something went wrong..Favourites not added.." });
  }
};

export { getSongs, getPlaylistByTag, toggleFavourites };
