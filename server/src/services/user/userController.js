import bcrypt from "bcrypt";
import UserRepository from "./userRepository.js";
import InvariantError from "../../exceptions/invariantError.js";
import NotFoundError from "../../exceptions/notFoundError.js";
import response from "../../utils/response.js";

const UserController = {
  async getMe(req, res, next) {
    try {
      const user = await UserRepository.findById(req.user.id);
      if (!user) throw new NotFoundError("Pengguna tidak ditemukan");
      return response(res, 200, "Berhasil mengambil profil", user);
    } catch (error) {
      next(error);
    }
  },

  async updateMe(req, res, next) {
    try {
      const { email, username, password } = req.validated;
      const isDuplicate = await UserRepository.checkDuplicate(
        req.user.id,
        email,
        username,
      );
      if (isDuplicate) {
        throw new InvariantError(
          "Email atau username sudah digunakan akun lain",
        );
      }

      const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
      const updatedUser = await UserRepository.updateCredentials(req.user.id, {
        email,
        username,
        hashedPassword,
      });

      return response(
        res,
        200,
        "Profil dan kredensial berhasil diperbarui",
        updatedUser,
      );
    } catch (error) {
      next(error);
    }
  },
};

export default UserController;
