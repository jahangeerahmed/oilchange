import { BaseRepository } from './BaseRepository';
import { User, IUser } from '../entities/User';

export class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(User);
  }

  /** Find a user by their unique username */
  async findByUsername(username: string): Promise<IUser | null> {
    return this.findOne({ username: username.toLowerCase() });
  }
}
