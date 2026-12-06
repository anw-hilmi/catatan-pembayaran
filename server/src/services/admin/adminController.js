import crypto from "crypto";
import bcrypt from "bcrypt";
import AdminRepository from "./adminRepository.js";
import InvariantError from "../../exceptions/invariantError.js";
import NotFoundError from "../../exceptions/notFoundError.js";
import response from "../../utils/response.js";

const AdminController = {
  async getAccounts(req, res, next) {
    try {
      const accounts = await AdminRepository.findAll();
      return response(res, 200, "Berhasil mengambil daftar akun", accounts);
    } catch (error) {
      next(error);
    }
  },

  async createAccount(req, res, next) {
    try {
      const { role, email, username, password } = req.validated;
      const isDuplicate = await AdminRepository.checkDuplicate(email, username);
      if (isDuplicate) {
        throw new InvariantError("Email atau username sudah terdaftar");
      }

      const id = `acc-${crypto.randomUUID()}`;
      const hashedPassword = await bcrypt.hash(password, 10);
      const account = await AdminRepository.create({
        id,
        role,
        email,
        username,
        hashedPassword,
      });

      return response(res, 201, "Akun baru berhasil ditambahkan", account);
    } catch (error) {
      next(error);
    }
  },

  async updateAccount(req, res, next) {
    try {
      const { id } = req.params;
      const { role, email, username, password } = req.validated;

      const existing = await AdminRepository.findById(id);
      if (!existing) throw new NotFoundError("Akun tidak ditemukan");

      const isDuplicate = await AdminRepository.checkDuplicate(
        email,
        username,
        id,
      );
      if (isDuplicate) {
        throw new InvariantError(
          "Email atau username sudah digunakan akun lain",
        );
      }

      const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
      const updated = await AdminRepository.update(id, {
        role,
        email,
        username,
        hashedPassword,
      });

      return response(res, 200, "Akun berhasil diperbarui", updated);
    } catch (error) {
      next(error);
    }
  },

  async deleteAccount(req, res, next) {
    try {
      const { id } = req.params;
      if (req.user.id === id) {
        throw new InvariantError(
          "Tidak dapat menghapus akun yang sedang digunakan",
        );
      }

      const existing = await AdminRepository.findById(id);
      if (!existing) throw new NotFoundError("Akun tidak ditemukan");

      await AdminRepository.delete(id);
      return response(res, 200, "Akun berhasil dihapus", null);
    } catch (error) {
      next(error);
    }
  },
};

export default AdminController;
