import { Types } from "mongoose"
import { DeliveryFeeEnum } from "../enum"

export interface ISettings {
    key : string
    restaurantName : string
    deliveryFee_defaultAmount : Types.Decimal128
    deliveryFee_recipient : DeliveryFeeEnum
    tax_vat_enabled : boolean
    tax_vat_ratePercent : Types.Decimal128
    tax_serviceCharge_enabled : boolean
    tax_serviceCharge_ratePercent : Types.Decimal128
    minimumCashBalance : Types.Decimal128
    updatedBy : Types.ObjectId
    updatedAt? : Date
}