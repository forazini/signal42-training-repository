export default function Icon({ svg }: { svg: string }) {
	return <span dangerouslySetInnerHTML={{ __html: svg }} />;
}
