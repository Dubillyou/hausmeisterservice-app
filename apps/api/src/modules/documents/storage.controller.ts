import { BadRequestException, Controller, Get, Query, Res } from "@nestjs/common";
import { StorageService } from "../../domain/services/storage.service";

@Controller("storage")
export class StorageController {
  constructor(private readonly storage: StorageService) {}

  @Get("download")
  async download(
    @Query("key") key: string,
    @Query("expires") expires: string,
    @Query("signature") signature: string,
    @Res() response: any,
  ) {
    if (!key || !expires || !signature) {
      throw new BadRequestException("Missing signed download parameters");
    }

    const isValid = this.storage.verifySignedDownloadUrl(key, Number(expires), signature);
    if (!isValid) {
      throw new BadRequestException("Invalid or expired download signature");
    }

    const file = await this.storage.download(key);
    response.setHeader("Content-Type", file.contentType ?? "application/octet-stream");
    response.send(file.body);
  }
}
