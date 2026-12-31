import moongose from "mongoose"

const UserSchema= new moongose.Schema({

    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
    },
    password:{
        type:String,
        required:true,
    }

})

export default moongose.model("User",UserSchema);