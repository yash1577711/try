declare module '@/api/professionalApi' {
  const professionalApi: {
    getPublicProfileById: (id: string) => Promise<any>;
    [key: string]: any;
  };
  export default professionalApi;
}
