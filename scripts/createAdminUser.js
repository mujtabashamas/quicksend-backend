const CONSTANTS = require("../constants");
const mongoose = require("mongoose");
mongoose.set('strictQuery', true);

const userModel = require("../models/user.model");

let name = "admin";
let email = "user@example.com";
let password = "REDACTED";

(async () => {
  mongoose
    .connect(CONSTANTS.MONGODB_URI)
    .then(
      async () => {
        console.log("Mongo Connected");

        let userExist = await userModel.findOne({ email: email });
        if (userExist) {
          console.log("[-] - Admin with the email already exist");
          process.exit(0);
        }

        let user = new userModel({
          email: email,
          name,
          role: "admin",
          password: password,
        });
        await user.save();
        console.log("[+] - Admin created successfully");

        process.exit(0);
      },
      (err) => {
        /** handle initial connection error */
        console.log(err);
        process.exit(1);
      }
    );
})();