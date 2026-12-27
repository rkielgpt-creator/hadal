window.LAND=0;if(!window.LH){window.LH=1;Bus.on('frame',()=>{if(++window.LAND===65){Impact.land([G.player.pos[0]+sin(G.player.yaw)*2.6,G.player.pos[1],G.player.pos[2]+cos(G.player.yaw)*2.6],3);}})}
