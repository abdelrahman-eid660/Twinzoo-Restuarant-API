import { Types } from "mongoose"

export interface ICustomers {
    name : string
    phones : [string]
    // addresses : [{
    //     label : string,
    //     area : string
    //     city : string
    //     governorate : string
    //     location : {lat : string , ing : string}
    //     isDefualt : boolean
    // }]
    notes? : string,
    isActive : boolean
    createdBy : Types.ObjectId
    createdAt : Date
    updatedAt : Date
}