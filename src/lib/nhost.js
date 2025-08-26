// src/lib/nhost.js (recommended location)
import { NhostClient } from '@nhost/react';


  const nhost = new NhostClient({
  subdomain: "djydeiyrvwppwuxnnben",
  region: 'us-east-1',
  autoRefreshToken: true,
});

export default nhost ;
