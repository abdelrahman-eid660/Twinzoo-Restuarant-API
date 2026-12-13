/* eslint-disable @typescript-eslint/no-unsafe-function-type */
import { diskStorage, memoryStorage } from "multer";
import { tmpdir } from "node:os";
import { StorageApproachEnum } from "src/common/enum";
import type { Request } from "express"
import { randomUUID } from "node:crypto";
import { BadRequestException } from "@nestjs/common";

export const CloudMulter = ({storageAprroach = StorageApproachEnum.MEMORY , validation = [] , fileSize = 3}:{storageAprroach? : StorageApproachEnum , validation? : string[] , fileSize? : number })=>{
    return {
        storage : storageAprroach === StorageApproachEnum.MEMORY ? memoryStorage() : diskStorage({
            destination(req : Request, file : Express.Multer.File, cb : (error : Error | null , destination : string) => void) {
                cb(null , tmpdir())
            },
            filename(req : Request, file : Express.Multer.File, cb : (error : Error | null , filename : string) => void) {
                cb(null , `${randomUUID()}_${file.originalname}`)
            },
        }),
        fileFilter(req : Request , file : Express.Multer.File , cb : Function){
            if (!validation.includes(file.mimetype)) {
                return cb(new BadRequestException('صيغة الملف غير صحيحة.'));
            }
            return cb(null , true);
        },
        limits : {fileSize : fileSize * 1024 * 1024 }
    }
}