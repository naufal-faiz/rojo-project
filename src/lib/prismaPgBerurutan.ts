import { PrismaPg } from "@prisma/adapter-pg";

export class PrismaPgBerurutan extends PrismaPg {
  override async connect() {
    const adapter = await super.connect();
    const mulai = adapter.startTransaction.bind(adapter);

    adapter.startTransaction = async (isolasi) => {
      const transaksi = await mulai(isolasi);
      let terakhir = Promise.resolve();

      // Relasi Prisma bisa mengirim beberapa query sekaligus pada satu koneksi transaksi pg.
      const antre = <T>(jalankan: () => Promise<T>) => {
        const hasil = terakhir.then(jalankan);
        terakhir = hasil.then(
          () => undefined,
          () => undefined,
        );
        return hasil;
      };
      const baca = transaksi.queryRaw.bind(transaksi);
      const tulis = transaksi.executeRaw.bind(transaksi);
      transaksi.queryRaw = (query) => antre(() => baca(query));
      transaksi.executeRaw = (query) => antre(() => tulis(query));
      return transaksi;
    };

    return adapter;
  }
}
