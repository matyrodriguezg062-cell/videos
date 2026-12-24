import './index.css';
import {Composition} from 'remotion';
import {Rodrigazo, TOTAL} from './rodrigazo/Video';
import {FPS} from './rodrigazo/kit';

export const RemotionRoot: React.FC = () => (
	<Composition id="Rodrigazo" component={Rodrigazo} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} defaultProps={{audio: true}} />
);
