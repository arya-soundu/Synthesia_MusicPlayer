import mongoose from "mongoose";
import bcrypt from "bcrypt";
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, "This is required!!"],
    unique: true,
  },
  email: {
    type: String,
    required: [true, "Email id is required!!"],
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, "Password is required!!"],
    minLength: 6,
  },
  avatar: { type: String, default: "" },
  resetPasswordToken: String,
  resetPasswordTokenExpires: Date,

  favourites: [
    {
      id: { type: String, required: true },
      name: String,
      artist_name: String,
      image: String,
      duration: String,
      audio: String,
    },
  ],
});

//Pre save hook to hash password before saving
userSchema.pre("save", async function () {
  const user = this;
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

//Compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
