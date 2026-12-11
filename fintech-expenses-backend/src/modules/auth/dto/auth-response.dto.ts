import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export interface AuthResponseDto {
  accessToken: string;
  user: UserResponseDto;
}
