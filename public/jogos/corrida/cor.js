// Mais cor e contraste, luz quente e sombra fria.
// Entra no fim de cada material em vez de num passe extra na tela inteira: quase não custa nada no celular
// e a imagem continua nítida. Quem escreve o próprio shader (céu, água) inclui COR na mão.
import { ShaderChunk } from 'three'
export const COR = `{vec3 k=clamp(gl_FragColor.rgb,0.,1.);float z=dot(k,vec3(.3,.59,.11));
 k=clamp(mix(vec3(z),k,1.16),0.,1.);k=mix(k,k*k*(3.-2.*k),.32);
 gl_FragColor.rgb=k*mix(vec3(.98,.98,1.03),vec3(1.02,1.005,.975),smoothstep(.15,.8,z));}`
ShaderChunk.fog_fragment += '\n' + COR
