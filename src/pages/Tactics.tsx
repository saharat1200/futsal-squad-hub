import { FutsalField } from '@/components/tactics/FutsalField';

const TacticsPage = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground">กระดานแทคติก</h1>
        <p className="text-muted-foreground mt-1">วางแผนเกมและเซ็ตเพลย์</p>
      </div>

      <FutsalField />
    </div>
  );
};

export default TacticsPage;
