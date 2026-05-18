import { Server } from '@hocuspocus/server';

const server = new Server({
    port: 1234,

    async onConnect(data) {
        console.log(`Ada user yang masuk ke dokumen: ${data.documentName}`);
    },
})

server.listen().then(() => {
    console.log('Server Manajer Ruangan berhasil menyala di ws://localhost:1234');
});